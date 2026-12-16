(() => {
  const CLUB_IDS = new Set(["danggwi", "hwanggi", "jihwang", "omija", "gugija"]);
  let client = null;
  let memberId = null;
  let mode = "loading";
  let message = "";

  function setMode(nextMode, nextMessage = "") {
    mode = nextMode;
    message = nextMessage;
    window.dispatchEvent(new CustomEvent("club-database-status", { detail: { mode } }));
  }

  function readLocalClub() {
    try {
      return localStorage.getItem("my_club");
    } catch {
      return null;
    }
  }

  function saveLocalClub(clubId) {
    try {
      localStorage.setItem("my_club", clubId);
    } catch {
      // Supabase still holds the shared membership if browser storage is unavailable.
    }
  }

  async function readMembership() {
    const { data, error } = await client
      .from("club_memberships")
      .select("club_id")
      .eq("user_id", memberId)
      .maybeSingle();
    if (error) throw error;
    return data?.club_id || null;
  }

  async function insertMembership(clubId) {
    const { data, error } = await client
      .from("club_memberships")
      .insert({ user_id: memberId, club_id: clubId })
      .select("club_id")
      .single();

    if (error) {
      const savedClubId = await readMembership().catch(() => null);
      if (savedClubId === clubId) return savedClubId;
      throw error;
    }
    return data.club_id;
  }

  async function ensureMemberSession() {
    if (memberId) return memberId;

    const { data, error } = await client.auth.signInAnonymously();
    if (error) throw error;
    if (!data.session?.user?.id) throw new Error("익명 가입을 시작하지 못했어요.");
    memberId = data.session.user.id;
    return memberId;
  }

  async function initialize() {
    try {
      const response = await fetch("/api/supabase-config", {
        headers: { Accept: "application/json" },
        cache: "no-store",
      });
      if (!response.ok) throw new Error("Supabase 연결 설정을 확인하지 못했어요.");

      const config = await response.json();
      if (!config.enabled) {
        setMode("local");
        return;
      }
      if (!window.supabase?.createClient) {
        throw new Error("Supabase 연결 라이브러리를 불러오지 못했어요.");
      }

      client = window.supabase.createClient(config.url, config.anonKey, {
        auth: {
          autoRefreshToken: true,
          detectSessionInUrl: false,
          persistSession: true,
        },
      });

      const { data: sessionData, error: sessionError } = await client.auth.getSession();
      if (sessionError) throw sessionError;
      let session = sessionData.session;

      const localClubId = readLocalClub();
      if (!session && CLUB_IDS.has(localClubId)) {
        const { data, error } = await client.auth.signInAnonymously();
        if (error) throw error;
        session = data.session;
      }

      if (session?.user?.id) {
        memberId = session.user.id;
        let clubId = await readMembership();
        if (clubId && !CLUB_IDS.has(clubId)) throw new Error("저장된 동아리 정보가 올바르지 않아요.");

        if (!clubId && CLUB_IDS.has(localClubId)) clubId = await insertMembership(localClubId);
        if (clubId) saveLocalClub(clubId);
      }

      setMode("connected");
    } catch (error) {
      setMode("error", typeof error?.message === "string" ? error.message.slice(0, 240) : "Supabase 연결을 확인해 주세요.");
    }
  }

  const ready = initialize();

  async function saveMembership(clubId) {
    await ready;
    if (!CLUB_IDS.has(clubId)) throw new Error("선택한 동아리를 확인해 주세요.");
    if (mode === "local") return { mode, clubId };
    if (mode !== "connected" || !client) throw new Error("공유 현황 연결을 확인해 주세요.");

    await ensureMemberSession();

    const currentClubId = await readMembership();
    if (currentClubId) {
      if (currentClubId !== clubId) throw new Error("이미 다른 동아리에 가입되어 있어요.");
      saveLocalClub(currentClubId);
      return { mode, clubId: currentClubId, alreadyJoined: true };
    }

    const savedClubId = await insertMembership(clubId);
    saveLocalClub(savedClubId);
    return { mode, clubId: savedClubId, alreadyJoined: false };
  }

  async function loadCounts() {
    await ready;
    if (mode !== "connected" || !client) throw new Error("Supabase 공유 현황을 불러오지 못했어요.");

    const { data, error } = await client.rpc("get_club_counts");
    if (error) throw error;

    const counts = Object.fromEntries([...CLUB_IDS].map((clubId) => [clubId, 0]));
    for (const row of data || []) {
      if (CLUB_IDS.has(row.club_id)) counts[row.club_id] = Math.max(0, Number(row.member_count) || 0);
    }
    return counts;
  }

  window.ClubDatabase = Object.freeze({
    ready,
    saveMembership,
    loadCounts,
    get mode() { return mode; },
    get message() { return message; },
  });
})();
