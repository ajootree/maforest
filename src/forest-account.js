const ForestAccount = (() => {
  const CLOUD_CONFIG = {
    endpoint:
      "https://paycsshgmkbxwwnwsqsx.supabase.co/functions/v1/forest-save",
    authUrl: "https://paycsshgmkbxwwnwsqsx.supabase.co/auth/v1",
    publicKey: "sb_publishable_0j5xgHYW_kzc-InVjMvgOQ_jWrveM34",
    // 서버(forest-save)가 'maforest' 게임을 받도록 바꿔 배포한 뒤 true로 바꾸세요. (README의 '계정으로 이어하기' 참고)
    enabled: false,
  };
  const GAME = "maforest";

  // Game-scoped cloud accounts. Passwords and tokens are never written to browser storage.
  const SCHOOL_REGIONS = [
    ["", "전국"],
    ["B10", "서울"],
    ["C10", "부산"],
    ["D10", "대구"],
    ["E10", "인천"],
    ["F10", "광주"],
    ["G10", "대전"],
    ["H10", "울산"],
    ["I10", "세종"],
    ["J10", "경기"],
    ["K10", "강원"],
    ["M10", "충북"],
    ["N10", "충남"],
    ["P10", "전북"],
    ["Q10", "전남"],
    ["R10", "경북"],
    ["S10", "경남"],
    ["T10", "제주"],
  ];
  const normalizeNickname = (value) =>
    String(value || "")
      .normalize("NFKC")
      .trim()
      .toLocaleLowerCase("ko-KR");
  function validNickname(value) {
    return /^[가-힣a-zA-Z0-9_-]{2,8}$/.test(
      String(value || "")
        .normalize("NFKC")
        .trim(),
    );
  }
  const validPin = (value) =>
    typeof value === "string" && /^[0-9]{4}$/.test(value);
  function schoolFromRow(row) {
    if (
      !/^[A-Z]\d{2}$/.test(row?.ATPT_OFCDC_SC_CODE) ||
      !/^\d{6,10}$/.test(row?.SD_SCHUL_CODE)
    )
      return null;
    return {
      office: row.ATPT_OFCDC_SC_CODE,
      code: row.SD_SCHUL_CODE,
      name: row.SCHUL_NM,
      region: row.LCTN_SC_NM,
      address: row.ORG_RDNMA || "",
    };
  }
  async function searchSchools(query, region = "", fetcher = fetch, signal) {
    const q = String(query || "").trim();
    if (q.length < 2) return [];
    const params = new URLSearchParams({
      Type: "json",
      pIndex: "1",
      pSize: "5",
      SCHUL_NM: q,
    });
    if (region) params.set("ATPT_OFCDC_SC_CODE", region);
    const r = await fetcher(
      "https://open.neis.go.kr/hub/schoolInfo?" + params,
      { signal },
    );
    if (!r.ok)
      throw Error("학교 검색에 연결하지 못했어요. 다시 검색해 주세요.");
    const data = await r.json();
    if (data.RESULT && data.RESULT.CODE !== "INFO-200")
      throw Error("학교 검색이 잠깐 쉬고 있어요. 다시 검색해 주세요.");
    return (data.schoolInfo?.[1]?.row || []).map(schoolFromRow).filter(Boolean);
  }
  class CloudSave {
    constructor({
      endpoint = "",
      authUrl = "",
      publicKey = "",
      fetcher = globalThis.fetch,
      storage = null,
      onStatus = () => {},
    } = {}) {
      this.endpoint = endpoint;
      this.authUrl = authUrl;
      this.publicKey = publicKey;
      this.fetcher = async (...args) => {
        try {
          return await fetcher.call(globalThis, ...args);
        } catch {
          throw Error(
            "서버에 연결하지 못했어요. 연결을 확인하고 다시 시도해 주세요.",
          );
        }
      };
      this.storage = storage;
      this.onStatus = onStatus;
      this.session = null;
      this.profile = null;
      this.revision = 0;
      this.stamp = null;
      this.pending = null;
      this.busy = null;
      this.generation = 0;
      this.status = "signed-out";
    }
    get enabled() {
      return !!this.endpoint;
    }
    setStatus(status) {
      this.status = status;
      this.onStatus(status);
    }
    async request(action, data = {}, session = this.session) {
      if (!this.enabled) throw Error("서버 저장을 준비하고 있어요.");
      const r = await this.fetcher(this.endpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(session?.access_token
            ? { Authorization: "Bearer " + session.access_token }
            : {}),
        },
        body: JSON.stringify({ game: GAME, action, ...data }),
        signal: AbortSignal.timeout(15000),
      });
      const body = await r.json().catch(() => ({}));
      if (!r.ok) {
        const e = Error(
          body.message ||
            "서버와 연결하지 못했어요. 잠시 후 다시 시도해 주세요.",
        );
        e.code = body.code;
        e.status = r.status;
        throw e;
      }
      return body;
    }
    async auth(path, data, token) {
      const r = await this.fetcher(this.authUrl + path, {
        method: "POST",
        headers: {
          apikey: this.publicKey,
          "Content-Type": "application/json",
          ...(token ? { Authorization: "Bearer " + token } : {}),
        },
        body: JSON.stringify(data),
        signal: AbortSignal.timeout(15000),
      });
      const body = await r.json().catch(() => ({}));
      if (!r.ok) {
        const error = Error(
          r.status === 429
            ? "잠시 기다렸다가 다시 로그인해 주세요."
            : "학교·닉네임·비밀번호를 확인해 주세요.",
        );
        error.status = r.status;
        throw error;
      }
      return body;
    }
    async login({
      school,
      nickname,
      password,
      register = false,
      confirmPassword = "",
      acknowledged = false,
    }) {
      if (!school?.code || !school?.office)
        throw Error("검색 결과에서 학교를 골라 주세요.");
      if (!validNickname(nickname))
        throw Error("닉네임은 한글·영문·숫자 2~8글자로 적어 주세요.");
      if (!validPin(password))
        throw Error("비밀번호는 숫자 4자리로 적어 주세요.");
      if (register && confirmPassword !== password)
        throw Error("비밀번호가 서로 달라요.");
      if (register && !acknowledged)
        throw Error("비밀번호를 찾을 수 없다는 안내를 확인해 주세요.");
      const identity = {
        school: { office: school.office, code: school.code },
        nickname: nickname.normalize("NFKC").trim(),
        password,
      };
      if (register)
        await this.request(
          "register",
          { ...identity, confirmPassword, acknowledged },
          null,
        );
      const { session } = await this.request("pin-login", identity, null);
      const result = await this.request("load", {}, session);
      this.generation++;
      this.session = session;
      this.profile = result.profile;
      this.revision = result.revision || 0;
      this.pending = null;
      this.busy = null;
      this.setStatus("saved");
      return { ...result, session };
    }
    async renew() {
      if (!this.session?.refresh_token) {
        const e = Error("다시 로그인해 주세요.");
        e.status = 401;
        throw e;
      }
      const epoch = this.generation;
      try {
        const result = await this.auth("/token?grant_type=refresh_token", {
          refresh_token: this.session.refresh_token,
        });
        if (this.generation === epoch) this.session = result;
      } catch (e) {
        if ([400, 401, 403].includes(e.status)) e.status = 401;
        throw e;
      }
    }
    async logout() {
      const old = this.session;
      this.generation++;
      this.session = null;
      this.profile = null;
      this.pending = null;
      this.busy = null;
      this.stamp = null;
      this.revision = 0;
      this.setStatus("signed-out");
      if (old)
        try {
          await this.auth("/logout?scope=local", {}, old.access_token);
        } catch {}
    }
  }

  // Tokens live only in memory. A reload returns to the device forest.
  const api = new CloudSave(CLOUD_CONFIG);
  let lastAttempt = 0;
  let active = false,
    synced = "",
    inFlight = null,
    lastEnding = 0,
    locked = false,
    storageWarning = false,
    status = "";
  const dialog = document.createElement("dialog");
  dialog.id = "forest-cloud";
  const css = document.createElement("style");
  css.textContent = `
#forest-cloud{margin:auto;width:min(440px,94vw);max-height:90dvh;overflow:auto;touch-action:pan-y;background:#f6fbff;color:#173955;padding:22px;border:0;border-radius:24px;font:16px/1.5 system-ui;box-shadow:0 20px 80px #1236}
#forest-cloud::backdrop{background:#09243f99}
#forest-cloud :is(input,select,button){font:inherit;padding:9px;border:1px solid #abc;border-radius:12px;background:white;color:inherit;min-width:0;min-height:44px;touch-action:manipulation}
#forest-cloud input:not([type=checkbox]),#forest-cloud select{width:100%;user-select:text}
#forest-cloud button{font-weight:700;cursor:pointer}
#forest-cloud button.primary{background:#12634d;color:white}
#forest-cloud button:disabled{opacity:.45}
#forest-cloud section,#forest-cloud fieldset{display:grid;gap:10px;border:none;padding:0;margin:0;min-width:0}
#forest-cloud,#forest-cloud *{box-sizing:border-box}
#forest-cloud .pair{display:grid;grid-template-columns:96px minmax(0,1fr) 68px;gap:7px;align-items:center}
#forest-cloud .pair button{white-space:nowrap}
#forest-cloud .pair>*{height:46px}
@media(max-width:410px){
 #forest-cloud{padding:16px}
 #forest-cloud .pair{grid-template-columns:minmax(0,1fr) 68px}
 #forest-cloud #region{grid-column:1/-1}
}
#forest-cloud [hidden]{display:none!important}
#forest-cloud output{color:#8b401c;display:block;min-height:1.5em}
#forest-cloud input[type=checkbox]{vertical-align:middle;width:21px}
#forest-cloud h2{font-size:21px;margin:0}
#forest-cloud small{font-size:14px}
#forest-cloud .danger{color:#a32531}
`;
  document.head.append(css);
  document.body.append(dialog);
  const find = (q) => dialog.querySelector(q);
  const key = () => GAME + "_account_" + api.profile.id;
  function label(message) {
    status = message;
    const el = document.querySelector("#who .nm small");
    if (el)
      el.textContent = (typeof GRADE !== "undefined" ? GRADE.label + " · " : "") + (storageWarning
        ? "⚠ 기기 저장 실패"
        : message || "☁ 계정 · 기기 저장");
  }
  function backup(serial) {
    try {
      if (active) {
        if (!S.introSeen || !api.profile) return;
        const cache = key(),
          prev = JSON.parse(localStorage.getItem(cache) || "null");
        if (prev && prev.revision > api.revision) {
          locked = true;
          label("⚠ 다른 탭 확인");
          return;
        }
        if (serial === synced) localStorage.removeItem(cache);
        else
          localStorage.setItem(
            cache,
            JSON.stringify({ revision: api.revision, serial }),
          );
      } else localStorage.setItem(SAVE_KEY, serial);
    } catch {
      if (!storageWarning)
        toast("기기에 저장하지 못했어요. 저장 공간을 확인해 주세요.", "warn");
      storageWarning = true;
      label(status);
    }
  }
  let resetting = false;
  function persist() {
    if (resetting) return;
    if (active && !api.profile) return;
    const serial = JSON.stringify(S);
    backup(serial);
    if (
      active &&
      S.introSeen &&
      (S.ending !== lastEnding || (!synced && !inFlight && !lastAttempt))
    ) {
      lastEnding = S.ending;
      void flush();
    }
  }
  async function authorized(action, body) {
    try {
      return await api.request(action, body);
    } catch (e) {
      if (e.status !== 401) throw e;
      await api.renew();
      return api.request(action, body);
    }
  }
  async function flush() {
    if (inFlight) {
      if (!(await inFlight)) return false;
      return flush();
    }
    if (!active || locked || !S.introSeen || !api.profile) return false;
    const serial = JSON.stringify(S);
    if (serial === synced) return true;
    if (!valid(S)) {
      label("⚠ 숲 정보 확인");
      return false;
    }
    backup(serial);
    if (locked) return false;
    lastAttempt = Date.now();
    label("☁ 저장 중…");
    inFlight = (async () => {
      try {
        const r = await authorized("save", {
          state: JSON.parse(serial),
          revision: api.revision,
        });
        if (r.revision !== api.revision + 1) throw Error();
        api.revision = r.revision;
        synced = serial;
        backup(JSON.stringify(S));
        label("☁ " + new Date().toTimeString().slice(0, 5) + " 저장됨");
        return true;
      } catch (e) {
        locked = e.status === 409 || e.status === 401;
        label(
          e.status === 409
            ? "⚠ 기록 충돌"
            : e.status === 401
              ? "⚠ 재로그인"
              : "⚠ 저장 재시도",
        );
        return false;
      } finally {
        inFlight = null;
      }
    })();
    return inFlight;
  }
  function valid(d) {
    return (
      d &&
      d.qVer === 3 &&
      d.landVer === 3 &&
      d.introSeen === true &&
      Array.isArray(d.buildings) &&
      d.stats &&
      d.res &&
      d.eco &&
      d.quiz &&
      typeof d.name === "string" &&
      !/[<>&"'\\]|__proto__/.test(
        JSON.stringify(d).replaceAll('"', "").replaceAll("'", ""),
      ) &&
      d.buildings.every((b) => Object.hasOwn(IT, b.id))
    );
  }
  function enter(state, remote) {
    if (state && !valid(state))
      throw Error("이 버전에서 열 수 없는 숲이에요. 기기 숲은 그대로예요.");
    closeModals();
    hideShoot();
    setEdit(false);
    synced = remote ? JSON.stringify(remote) : "";
    S = state ? structuredClone(state) : defState();
    active = true;
    locked = false;
    lastEnding = S.ending;
    dialog.close();
    fixSizes();
    go("forest");
    label(remote ? "☁ 계정 숲" : "☁ 새 계정 숲");
    if (!S.introSeen) {
      intro();
      return;
    }
    persist();
  }
  function page(html) {
    dialog.innerHTML =
      "<fieldset><section>" +
      html +
      '</section></fieldset><output role="status"></output>';
    if (!dialog.open) dialog.showModal();
  }
  function bind(id, fn) {
    find("#" + id).onclick = async () => {
      const box = find("fieldset"),
        out = find("output");
      box.disabled = true;
      out.textContent = "잠시만요…";
      try {
        await fn();
        if (out.isConnected) out.textContent = "";
      } catch (e) {
        out.textContent = e.message || "연결을 확인해 주세요.";
      } finally {
        box.disabled = false;
      }
    };
  }
  dialog.oncancel = (e) => {
    if (find("fieldset")?.disabled || (!active && api.profile))
      e.preventDefault();
  };
  dialog.onclose = () => {
    if (!dialog.open) dialog.replaceChildren();
  };
  function choose(result) {
    let pending = null;
    try {
      pending = JSON.parse(localStorage.getItem(key()));
    } catch {}
    const same = pending && pending.revision === api.revision;
    page(
      '<h2>🌲 이어갈 숲 선택</h2><p id="summary"></p>' +
        (same
          ? '<button id="retry" class="primary">이 기기의 미전송 기록 이어가기</button>'
          : "") +
        (result.state
          ? '<button id="remote">서버 숲 열기</button>'
          : '<button id="new">새 계정 숲 만들기</button>' +
            (S.introSeen
              ? '<button id="copy">기기 숲 복사하기</button>'
              : "")) +
        '<small>원래 기기 숲은 그대로 남아요. 새로고침하면 로그아웃돼요.</small><button id="cancel">돌아가기</button>',
    );
    find("#summary").textContent =
      result.profile.nickname +
      " · " +
      (result.state
        ? result.state.name + " (퀘스트 " + result.state.questStep + ")"
        : "저장된 숲이 없어요.") +
      (pending && !same ? " 다른 버전의 미전송 기록은 별도로 보관해요." : "");
    if (same)
      bind("retry", () => enter(JSON.parse(pending.serial), result.state));
    function open(state) {
      if (pending) {
        if (
          same &&
          !confirm(
            "미전송 기록 대신 선택한 숲을 열까요? 미전송 기록은 따로 보관해요.",
          )
        )
          return;
        localStorage.setItem(key() + "-backup", JSON.stringify(pending));
        localStorage.removeItem(key());
      }
      enter(state, result.state);
    }
    if (result.state) bind("remote", () => open(result.state));
    else {
      bind("new", () => open(null));
      if (S.introSeen)
        bind("copy", () => {
          if (
            confirm("「" + S.name + "」은 내 숲인가요? 내 기록만 복사하세요.")
          )
            open(S);
        });
    }
    bind("cancel", () => {
      void api.logout();
      dialog.close();
    });
  }

  function authForm() {
    page(`<h2>☁ 다른 기기에서 이어하기</h2>
 <div class="pair"><select aria-label="지역" id="region" ></select><input id="school" placeholder="학교 이름" maxlength="30"><button id="search">검색</button></div>
 <select aria-label="학교 선택" id="schools"><option value="">검색 후 내 학교를 선택하세요</option></select>
 <small>학교 정보 출처 · 나이스 교육정보 개방 포털</small>
 <input id="nick" placeholder="닉네임 2~8자 (실명 금지)" autocomplete="off" maxlength="8">
 <input id="pin" type="password" inputmode="numeric" maxlength="4" placeholder="숫자 비밀번호 4자리" autocomplete="off">
 <section hidden id="signup">
 <input id="repeat" type="password" inputmode="numeric" maxlength="4" placeholder="숫자 비밀번호 다시 입력" autocomplete="off">
 <label><input id="ack" type="checkbox"> 비밀번호는 찾을 수 없어요. 안내를 읽었고, 필요한 보호자 동의를 받았어요.</label></section>
 <button class="primary" id="submit">로그인</button>
 <button id="toggle">계정 만들기</button><button id="cancel">기기 저장으로 돌아가기</button>`);
    const toggle = find("#toggle"),
      note = find("output");
    toggle.hidden = true;
    api
      .request("availability", {}, null)
      .then((info) => {
        toggle.hidden = !info.registration;
        if (!info.registration)
          note.textContent =
            "기존 계정으로 로그인할 수 있어요. 새 가입은 준비 중이에요.";
      })
      .catch(() => {
        note.textContent =
          "계정 연결을 확인하지 못했어요. 기기 저장으로 계속할 수 있어요.";
      });
    let schools = [],
      register = false;
    for (const [value, name] of SCHOOL_REGIONS)
      find("#region").add(new Option(name, value));
    const reset = () => {
      schools = [];
      find("#schools").replaceChildren(new Option("학교를 검색해 주세요", ""));
    };
    find("#region").onchange = reset;
    find("#school").oninput = reset;
    bind("search", async () => {
      reset();
      schools = await searchSchools(
        find("#school").value,
        find("#region").value,
        fetch,
        AbortSignal.timeout(10000),
      );
      if (!schools.length)
        throw Error("학교 이름을 두 글자 이상 입력하고 다시 검색해 주세요.");
      find("#schools").replaceChildren(
        new Option("목록에서 학교를 골라 주세요", ""),
      );
      schools.forEach((s, i) =>
        find("#schools").add(new Option(s.name + " · " + s.address, String(i))),
      );
    });
    bind("toggle", () => {
      register = !register;
      find("#signup").hidden = !register;
      find("#toggle").textContent = register
        ? "로그인으로 돌아가기"
        : "계정 만들기";
      find("#submit").textContent = register ? "가입하고 시작" : "로그인";
    });
    bind("cancel", () => dialog.close());
    bind("submit", async () => {
      const r = await api.login({
        school: schools[find("#schools").value],
        nickname: find("#nick").value,
        password: find("#pin").value,
        confirmPassword: find("#repeat").value,
        acknowledged: find("#ack").checked,
        register,
      });
      choose(r);
    });
  }
  function exit() {
    locked = true;
    dialog.innerHTML = "<p>로그아웃 중…</p>";
    void Promise.race([
      api.logout(),
      new Promise((r) => setTimeout(r, 1200)),
    ]).finally(() => location.reload());
  }
  function forestSettings() {
    page(`<h2>🌱 내 숲 설정</h2>
      <label for="forest-name">숲 이름 (최대 10자)</label>
      <input id="forest-name" maxlength="10" autocomplete="off">
      <button class="primary" id="rename">숲 이름 바꾸기</button>
      ${active ? '<small>로그인 닉네임은 그대로예요.</small>' :
      '<button id="latest">최신 버전 불러오기</button><small>기기 숲을 유지하고 게임을 다시 불러와요.</small><button class="danger" id="reset-local">이 기기 숲 초기화</button>'}
      <button id="back">닫기</button>`);
    const input = find("#forest-name");
    input.value = S.name;
    bind("back", () => dialog.close());
    bind("rename", async () => {
      const name = input.value.replace(/[<>&"\\]/g, "").trim();
      if (!name) throw Error("숲 이름을 입력해 주세요.");
      S.name = name;
      $("#t-name").textContent = name;
      persist();
      if (active && !(await flush())) throw Error("저장 실패 · " + status);
      if (storageWarning && !active) throw Error("기기에 저장하지 못했어요.");
      dialog.close();
      toast("숲 이름을 바꿨어요.");
    });
    if (active) return;
    function refresh() {
      const url = new URL(location.href);
      url.searchParams.set("refresh", Date.now());
      location.replace(url.href);
    }
    bind("latest", () => {
      persist();
      if (storageWarning) throw Error("저장에 실패해 새로고침을 멈췄어요.");
      refresh();
    });
    bind("reset-local", () => {
      page(`<h2>기기 숲을 지울까요?</h2><p>이 브라우저에 저장한 수학의숲 진행 기록은 복구할 수 없어요. 계정 숲은 그대로 남아요.</p>
      <button id="keep" class="primary">취소</button>
      <button id="confirm-reset" class="danger">기기 숲 지우고 처음부터 시작</button>`);
      bind("keep", forestSettings);
      bind("confirm-reset", () => {
        localStorage.removeItem(SAVE_KEY);
        resetting = true;
        refresh();
      });
    });
  }
  function menu() {
    if (!active) {
      page(`<h2>🌳 집에서도 내 숲을 가꾸고 싶나요?</h2>
        <div style="word-break:keep-all">계정에 숲을 저장하면 집이나 다른 기기에서 로그인해 이어서 할 수 있어요.</div>
        <small>이 기기에서만 할 때는 동의하거나 로그인할 필요가 없어요.</small>
        <section style="background:#e6f2f6;padding:12px;border-radius:14px;word-break:keep-all">
          <small><b>로그인</b>에 필요한 학교, 닉네임, 인증 정보와 <b>이어하기</b>에 필요한 숲 이름, 진행 기록을 저장해요.</small>
          <small>정보는 삭제할 때까지 보관해요. 계정 메뉴에서 기록을 지울 수 있어요.</small>
        </section>
        <label style="display:flex;align-items:center;gap:10px;min-height:48px;cursor:pointer">
          <input type="checkbox" id="account-consent" style="flex:none;height:22px;min-height:22px">
          개인정보 수집·이용에 동의해요
        </label>
        <button id="continue-account" class="primary" disabled>계정으로 계속하기</button>
        <button id="device-only">이 기기에서 계속하기</button>`);
      const agree = find("#account-consent"), next = find("#continue-account");
      agree.onchange = () => { next.disabled = !agree.checked; };
      next.onclick = () => { if (agree.checked) { authForm(); dialog.scrollTop = 0; } };
      bind("device-only", () => dialog.close());
      return;
    }
    page(`<h2 id="player"></h2><small id="sync"></small>
 <button id="account-name">숲 이름 수정</button><button id="syncNow" class="primary">지금 저장</button>
 <button id="leave">로그아웃하고 기기 숲으로</button>
 <details><summary>기록 관리</summary><small>비밀번호를 다시 입력하세요. 다른 게임에서 가입했거나 그 게임에 기록이 있으면 숲 기록만 삭제할 수 있어요.</small>
 <input id="verify" type="password" inputmode="numeric" maxlength="4" placeholder="비밀번호 4자리" autocomplete="off">
 <section><button class="danger" id="erase">서버 숲 기록 삭제</button><button class="danger" id="remove">계정 탈퇴</button></section></details>
 <button id="close">계속하기</button>`);
    bind("account-name", forestSettings);
    find("#player").textContent = api.profile.nickname + " · " + S.name;
    find("#sync").textContent =
      status +
      " · 변경 시 5분마다 자동 저장해요. 공용 기기에서는 꼭 로그아웃하세요.";
    bind("syncNow", async () => {
      if (!(await flush())) throw Error("저장 실패 · " + status);
      find("#sync").textContent = "서버에 저장했어요.";
    });
    bind("leave", async () => {
      if (
        (await flush()) ||
        confirm(
          "서버에 저장하지 못했어요. 이 기기에 미전송 기록을 남기고 나갈까요?",
        )
      )
        exit();
    });
    for (const id of ["erase", "remove"])
      bind(id, async () => {
        if (!validPin(find("#verify").value))
          throw Error("비밀번호를 다시 입력해 주세요.");
        if (
          !confirm(
            id === "erase"
              ? "서버의 수학의숲 기록을 영구 삭제할까요?"
              : "계정과 숲 기록을 영구 삭제할까요? 되돌릴 수 없어요.",
          )
        )
          return;
        if (inFlight) await inFlight;
        await authorized(id === "erase" ? "erase" : "delete-account", {
          revision: api.revision,
          pin: find("#verify").value,
        });
        try {
          localStorage.removeItem(key());
          localStorage.removeItem(key() + "-backup");
        } catch {}
        exit();
      });
    bind("close", () => dialog.close());
  }
  function setup() {
    if (DEMO) return;
    const who = $("#who"),
      old = who.onclick;
    // 내 숲 이름표는 누르지 않아요. 계정·업데이트는 ⚙️ 설정 창에서 열어요
    void who;
    label("");
    setInterval(() => {
      if (active && !dialog.open) void flush();
    }, 300000);
    document.addEventListener("visibilitychange", () => {
      if (document.hidden && active && !dialog.open) {
        persist();
        void flush();
      }
    });
  }
  return {
    enabled: !!CLOUD_CONFIG.enabled,
    setup,
    menu,
    forestSettings,
    persist,
    get active() {
      return active;
    },
    get paused() {
      return dialog.open;
    },
  };
})();
