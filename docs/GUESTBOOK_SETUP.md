# 留言留聲機資料庫設定

本頁前端已支援 Supabase REST API。GitHub Pages 是靜態主機，無法自行安全接收及保存所有訪客的留言，因此需要建立獨立 Supabase 專案。

## 1. 建立資料表

在 Supabase 專案的 SQL Editor 執行：

```sql
create table if not exists public.guestbook_messages (
  id uuid primary key default gen_random_uuid(),
  nickname text not null check (char_length(btrim(nickname)) between 1 and 20),
  message text not null check (char_length(btrim(message)) between 1 and 120),
  status text not null default 'approved' check (status in ('pending', 'approved', 'rejected')),
  created_at timestamptz not null default now()
);

alter table public.guestbook_messages enable row level security;

drop policy if exists "Public can read approved guestbook messages" on public.guestbook_messages;
create policy "Public can read approved guestbook messages"
on public.guestbook_messages for select
to anon, authenticated
using (status = 'approved');

drop policy if exists "Public can submit pending guestbook messages" on public.guestbook_messages;
drop policy if exists "Public can submit approved guestbook messages" on public.guestbook_messages;
create policy "Public can submit approved guestbook messages"
on public.guestbook_messages for insert
to anon, authenticated
with check (
  status = 'approved'
  and char_length(btrim(nickname)) between 1 and 20
  and char_length(btrim(message)) between 1 and 120
);

grant select, insert on public.guestbook_messages to anon, authenticated;
```

## 2. 設定前端連線

到 Supabase 專案的 Project Settings → API，取得 Project URL 與 anon/public key，填入 `assets/js/guestbook-config.js`：

- `supabaseUrl`: Project URL
- `anonKey`: anon / publishable key
- `table`: 保持 `guestbook_messages`

**絕對不可將 service_role / secret key 放進網站前端或 GitHub。** anon key 可公開，但必須搭配上述 RLS 政策。

## 3. 留言直接公開

訪客送出留言後會直接以 `approved` 狀態寫入，無須管理者逐筆審核。前端只讀取 `approved` 留言。這代表任何符合欄位限制的訪客留言都會立即公開，管理者不需日常審核，但仍可在 Supabase Table Editor 手動刪除垃圾或不適當內容。

## 4. 上線前安全檢查

- 確認 RLS 已啟用，匿名使用者只能讀取 approved 留言，並只能新增 approved 留言。
- 確認匿名使用者不能 update 或 delete 任何留言。
- 不要在前端使用 service_role key。
- 目前前端含有隱藏欄位與每個瀏覽器工作階段的送出冷卻，但這些只是輔助措施，不能取代伺服器端防濫用。
- 由於留言立即公開，建議日後加入 CAPTCHA / Turnstile 或 Edge Function 限流，降低垃圾留言與惡意內容風險。

## 5. v2.1 延續方式

留言資料存在獨立的 Supabase 資料表，不綁定 GitHub Pages 的 v2.0 頁面。v2.1 彩蛋頁沿用同一個 Supabase 專案、資料表與前端設定即可繼續讀取留言。
