create or replace function public.mymaztv_portal_data()
returns jsonb language plpgsql security definer stable set search_path=''
as $function$
declare
 v_email text := lower(coalesce(auth.jwt()->>'email',''));
 v_verified boolean;
 v_customer public.customers%rowtype;
 v_count integer;
 v_subscriptions jsonb;
 v_referrals jsonb;
begin
 if auth.uid() is null or v_email='' then raise exception 'Please sign in with your MazTV customer email.'; end if;
 select exists(select 1 from auth.users u where u.id=auth.uid() and u.email_confirmed_at is not null) into v_verified;
 if not v_verified then raise exception 'Please confirm your email address before opening MyMazTV.'; end if;
 select count(*) into v_count from public.customers c where lower(coalesce(c.email,''))=v_email;
 if v_count=0 then raise exception 'We could not match this login to a MazTV customer record. Contact maztv.mx@gmail.com so we can link your account.';
 elsif v_count>1 then raise exception 'More than one customer record uses this email. Contact MazTV support to link your account safely.'; end if;
 select * into v_customer from public.customers c where lower(coalesce(c.email,''))=v_email limit 1;
 select coalesce(jsonb_agg(jsonb_build_object('id',s.id,'plan',case lower(coalesce(p.code,'')) when 'lion' then 'Bronze' when 'trex' then 'Silver' when 'onyx' then 'Gold' else coalesce(s.package_name,'MazTV') end,'label',s.line_label,'status',s.status,'starts_on',s.start_date,'expires_at',s.expires_at,'connections',coalesce(s.connection_count,1),'term_months',s.term_months) order by s.expires_at desc),'[]'::jsonb) into v_subscriptions
 from public.subscriptions s left join public.providers p on p.id=s.provider_id where s.customer_id=v_customer.id;
 select coalesce(jsonb_agg(jsonb_build_object('status',r.status,'reward_status',r.reward_status,'reward_description',r.reward_description,'created_at',r.created_at,'converted_at',r.converted_at,'reward_issued_at',r.reward_issued_at,'reward_redeemed_at',r.reward_redeemed_at) order by r.created_at desc),'[]'::jsonb) into v_referrals
 from public.customer_referrals r where r.referrer_customer_id=v_customer.id;
 return jsonb_build_object('customer',jsonb_build_object('name',v_customer.full_name,'referral_code',v_customer.referral_code,'member_since',v_customer.created_at),'subscriptions',v_subscriptions,'referrals',v_referrals);
end;$function$;
revoke all on function public.mymaztv_portal_data() from public;
revoke all on function public.mymaztv_portal_data() from anon;
grant execute on function public.mymaztv_portal_data() to authenticated;