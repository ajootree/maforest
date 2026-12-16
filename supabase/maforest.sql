-- 수학의숲(maforest) 저장 칸 추가. forest.sql(과학의숲 2용)을 이미 적용한 데이터베이스에 한 번만 실행해요.
alter table public.forest_saves drop constraint if exists forest_saves_game_check;
alter table public.forest_saves add constraint forest_saves_game_check check (game in ('sciforest2','maforest'));

-- 게임별 기록 지우기 (예전 forest_erase는 과학의숲 2 전용이라 그대로 둬요)
create function public.forest_erase_game(p_owner uuid,p_game text,p_revision integer)
returns void language plpgsql security invoker set search_path='' as $$
begin
 update public.forest_saves set state=null,revision=revision+1,updated_at=now()
 where game=p_game and user_id=p_owner and revision=p_revision;
 if not found then raise exception 'revision conflict' using errcode='PT409'; end if;
end $$;
revoke all on function public.forest_erase_game(uuid,text,integer) from public,anon,authenticated;
grant execute on function public.forest_erase_game(uuid,text,integer) to service_role;
