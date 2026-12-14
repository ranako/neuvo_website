-- ONLY for the disposable neuvo_studio_fixture database, never a real project.
\set ON_ERROR_STOP on
do $$ begin if current_database()<>'neuvo_studio_fixture' then raise exception 'Refusing to test a non-fixture database'; end if; end $$;
begin;
set local role service_role;
do $$
declare draft public.studio_documents; live public.studio_documents; owner_id bigint; i integer;
begin
 select * into draft from public.studio_save_draft(jsonb_set((select body from public.studio_documents where id='draft'),'{brand,name}','"Fixture"'),0);
 if draft.revision<>1 then raise exception 'Draft revision did not advance'; end if;
 begin perform public.studio_save_draft(draft.body,0);raise exception 'Stale save accepted';exception when raise_exception then if sqlerrm<>'CONFLICT' then raise;end if;end;
 select * into live from public.studio_publish(1,'Fixture publish');
 if live.body#>>'{brand,name}'<>'Fixture' or live.revision<>1 then raise exception 'Publish failed';end if;
 if (select count(*) from public.studio_releases)<>1 then raise exception 'Previous release was not saved';end if;
 perform public.studio_save_draft(jsonb_set(draft.body,'{brand,name}','"Unpublished"'),1);
 begin perform public.studio_publish(1,'Stale');raise exception 'Stale publish accepted';exception when raise_exception then if sqlerrm<>'CONFLICT' then raise;end if;end;
 if (select body#>>'{brand,name}' from public.studio_documents where id='published')<>'Fixture' then raise exception 'Draft leaked into public content';end if;
 if (select count(*) from public.studio_releases)<>1 then raise exception 'Failed publish changed history';end if;
 owner_id:=public.studio_create_owner('fixture@example.invalid','fixture-password-digest');
 begin perform public.studio_create_owner('other@example.invalid','digest');raise exception 'Second owner accepted';exception when raise_exception then if sqlerrm<>'Setup is already complete.' then raise;end if;end;
 for i in 1..10 loop if not public.studio_throttle('fixture-login') then raise exception 'Valid attempt was throttled';end if;end loop;
 if public.studio_throttle('fixture-login') then raise exception 'Eleventh attempt was not blocked';end if;
end $$;
rollback;
do $$
declare table_name text;
begin
 foreach table_name in array array['studio_users','studio_sessions','studio_documents','studio_releases','studio_media','studio_attempts','studio_uploads'] loop
  if has_table_privilege('anon','public.'||table_name,'SELECT') or has_table_privilege('authenticated','public.'||table_name,'UPDATE') then raise exception 'Browser role can access %',table_name;end if;
  if not(select relrowsecurity from pg_class where oid=('public.'||table_name)::regclass) then raise exception 'RLS disabled for %',table_name;end if;
 end loop;
 if has_function_privilege('anon','public.studio_create_owner(text,text)','EXECUTE') or has_function_privilege('authenticated','public.studio_publish(integer,text)','EXECUTE') then raise exception 'Browser role can execute a privileged function';end if;
end $$;
begin;
set local role service_role;
do $$
declare payload jsonb;
begin
 payload:=jsonb_build_object('users',jsonb_build_array(jsonb_build_object('id',99,'email','import@example.invalid','password','preserved-digest')),'documents',(select jsonb_agg(jsonb_build_object('id',id,'body',body,'revision',4,'updated',updated)) from public.studio_documents),'releases',jsonb_build_array(jsonb_build_object('id',50,'body',(select body from public.studio_documents where id='published'),'note','Imported release','created',now())),'media','[]'::jsonb);
 perform public.studio_import_local(payload);
 if (select password from public.studio_users where id=99)<>'preserved-digest' then raise exception 'Owner digest lost';end if;
 if (select revision from public.studio_documents where id='published')<>4 then raise exception 'Document revision lost';end if;
 if nextval('public.studio_users_id_seq')<>100 or nextval('public.studio_releases_id_seq')<>51 then raise exception 'Imported sequence not advanced';end if;
 begin perform public.studio_import_local(payload);raise exception 'Used destination overwritten';exception when raise_exception then if sqlerrm<>'Destination Studio is already in use. Import cancelled.' then raise;end if;end;
end $$;
rollback;
select 'Studio transactions, conflict checks, single-owner setup, throttling, RLS, import and sequences passed.' as result;
