# Supabase 동아리 현황 연결

1. Supabase에서 프로젝트를 만들어요.
2. SQL Editor → New query에서 `supabase-clubs.sql` 내용을 실행해요. 동아리별 가입 수만 공개하고, 개별 가입 정보는 본인만 읽을 수 있게 설정합니다.
3. Authentication → Sign In / Providers에서 Anonymous Sign-Ins를 켜요. 이 사이트는 이름이나 이메일 없이 가입이 완료된 방문자에게만 익명 계정을 사용합니다.
4. Project Settings의 API에서 Project URL과 `anon` 또는 `publishable` 공개 키를 준비해요. `service_role` 또는 `secret` 키는 사용하지 마세요.
5. 웹사이트 서버의 `SUPABASE_URL`, `SUPABASE_ANON_KEY` 설정에 두 값을 넣으면 가입 기록과 집계가 Supabase를 사용합니다.

학생증 이름, 학번, 사진은 지금처럼 방문자의 브라우저에만 저장합니다. Supabase에는 익명 계정 ID, 선택한 동아리 ID, 가입 시각만 저장합니다.
