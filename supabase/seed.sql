-- Dữ liệu mẫu cho máy phát triển (supabase db reset). Không dùng cho dự án thật.
insert into public.invitations (slug) values ('thiep-thu') on conflict (slug) do nothing;
