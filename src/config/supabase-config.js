/* =========================================================
   EkoPuncak — Supabase & Repository Configuration
   ---------------------------------------------------------
   File ini adalah script PERTAMA yang dimuat di setiap halaman,
   sehingga sekaligus menyiapkan namespace global `window.EkoPuncak`
   (alias pendek `window.EK` dipakai oleh modul-modul internal).

   Catatan keamanan: SUPABASE_ANON_KEY adalah *publishable key* yang
   memang dirancang untuk dipakai di sisi browser. Keamanan data
   dijaga oleh Row Level Security (lihat database/schema.sql &
   supabase/migrations/seed_economics_videos.sql).
   JANGAN pernah menaruh `service_role` key di file frontend.
   ========================================================= */
window.EkoPuncak = window.EkoPuncak || {};
window.EK = window.EkoPuncak;

(function () {
  const EK = window.EkoPuncak;

  EK.SUPABASE_CONFIG = Object.freeze({
    SUPABASE_URL: 'https://tpmlnvzildurclxxdqkj.supabase.co',
    SUPABASE_REST_URL: 'https://tpmlnvzildurclxxdqkj.supabase.co/rest/v1/',
    SUPABASE_ANON_KEY:
      'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InRwbWxudnppbGR1cmNseHhkcWtqIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTQzMzc1MDksImV4cCI6MjEwOTkxMzUwOX0.QLuGtYDpnz0SIRZyfn0rXPKB9m5xfbZaxejVH4CHvKg',
    PROJECT_REF: 'tpmlnvzildurclxxdqkj',
    GITHUB_REPO: 'https://github.com/Lutzvex/EkoPuncak.git',
    GITHUB_URL: 'https://github.com/Lutzvex/EkoPuncak',
    SCHEMA_RAW_URL: 'https://raw.githubusercontent.com/Lutzvex/EkoPuncak/main/database/schema.sql',
    MIGRATION_SEED_PATH: 'supabase/migrations/seed_economics_videos.sql',

    /* Storage Bucket untuk Modul PDF, Foto Avatar & Materi Kelas Portal Guru */
    PDF_STORAGE_BUCKET: 'course_pdfs',
    AVATAR_STORAGE_BUCKET: 'avatars',
    CLASS_MATERIALS_BUCKET: 'class-materials',
    TEACHER_VERIFY_REQUIRED: false,

    /* Batas waktu setiap request cloud sebelum otomatis fallback ke LocalStorage */
    REQUEST_TIMEOUT_MS: 7000,
    /* Jeda debounce sinkronisasi XP/Pos ke cloud (<= 800ms agar cepat sinkron ke Mobile) */
    SYNC_DEBOUNCE_MS: 600,
    /* Nama tabel / view di Supabase */
    TABLES: Object.freeze({
      profiles: 'profiles',
      userSyncState: 'user_sync_state',
      mountain: 'mountain_progress',
      rooms: 'study_rooms',
      roomMessages: 'room_messages',
      aiChatSessions: 'ai_chat_sessions',
      chatSessions: 'chat_sessions',
      leaderboard: 'leaderboard_global',
      curriculumChapters: 'curriculum_chapters',
      learningVideos: 'learning_videos',
      knowledgeChunks: 'knowledge_chunks',
      schoolsRegistry: 'schools_registry',
      questionBankItems: 'question_bank_items',
      hybridQuestions: 'hybrid_questions',
      userQuestionAttempts: 'user_question_attempts',
      subchapterResults: 'subchapter_results',
      userLearningLibrary: 'user_learning_library',
      userProgress: 'user_progress',
      challengeScores: 'challenge_scores',
      feedback: 'feedback',
      classes: 'classes',
      classMembers: 'class_members',
      teacherAssignments: 'teacher_assignments',
      assignmentSubmissions: 'assignment_submissions',
      classAnnouncements: 'class_announcements',
    }),
  });
})();
