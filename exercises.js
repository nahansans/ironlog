/* =====================================================================
   IronLog – exercises.js
   Perpustakaan gerakan untuk menu "Belajar".

   Struktur tiap gerakan:
     id, name, category (Chest|Back|Legs|Shoulders|Arms|Cardio), level, equipment,
     muscles[]  : otot utama
     steps[]    : langkah melakukan gerakan
     tips[]     : tips teknik
     mistakes[] : kesalahan umum
     guide      : (opsional) { title, url } panduan tertulis
     videoId    : (opsional) ID video YouTube (11 karakter) agar video langsung
                  tersemat di aplikasi. Contoh: videoId: 'XXXXXXXXXXX'
                  Pengguna juga bisa menempelkan link sendiri lewat aplikasi.
   ===================================================================== */

export const GENERAL_TIPS = [
  'Lakukan pemanasan 5–10 menit (kardio ringan + mobilitas), lalu set pemanasan bertahap sebelum beban kerja.',
  'Kuasai teknik dulu, baru tambah beban. Rekam gerakan dari samping untuk memeriksa postur Anda.',
  'Progressive overload: naikkan beban atau repetisi sedikit demi sedikit (misalnya +2,5 kg) saat set terasa terkendali.',
  'Istirahat cukup antar set: gerakan berat umumnya 90–180 detik, gerakan isolasi 30–90 detik. Gunakan Rest Timer.',
  'Tidur cukup dan makan protein yang memadai membantu pemulihan otot.',
  'Pegal otot itu wajar, tetapi nyeri tajam atau nyeri sendi adalah tanda berhenti. Jika berlanjut, konsultasikan dengan tenaga profesional.',
];

export const EXERCISES = [
  /* ============================ CHEST ============================ */
  {
    id: 'bench-press', name: 'Bench Press', category: 'Chest', level: 'Menengah', equipment: 'Barbel & bench',
    muscles: ['Dada', 'Triceps', 'Bahu depan'],
    steps: [
      'Berbaring di bench dengan mata sejajar barbel. Pijak lantai dengan kuat, tarik bahu ke belakang dan ke bawah, dan pertahankan lengkung natural punggung bawah.',
      'Pegang barbel sedikit lebih lebar dari bahu dengan jempol melingkar. Pergelangan tangan lurus di atas siku.',
      'Lepas barbel dari rak, tahan di atas dada, lalu turunkan terkontrol ke dada bagian bawah. Siku sekitar 45–75° dari badan.',
      'Dorong barbel kembali ke atas sambil menekan lantai dengan kaki. Bahu tetap menempel di bench.',
    ],
    tips: [
      'Gunakan spotter atau safety pin pada rak, terutama saat mendekati beban maksimal.',
      'Tarik napas saat menurunkan, hembuskan saat mendorong.',
      'Jaga tulang belikat tetap rapat sepanjang set agar bahu lebih aman.',
    ],
    mistakes: [
      'Pantat terangkat dari bench saat mendorong.',
      'Memantulkan barbel dari dada.',
      'Siku terlalu terbuka (90°) sehingga bahu menanggung beban berlebih.',
      'Pergelangan tangan menekuk ke belakang.',
    ],
    guide: { title: 'StrongLifts – Panduan Bench Press', url: 'https://stronglifts.com/bench-press/' },
  },
  {
    id: 'incline-dumbbell-press', name: 'Incline Dumbbell Press', category: 'Chest', level: 'Pemula', equipment: 'Dumbbell & incline bench',
    muscles: ['Dada atas', 'Bahu depan', 'Triceps'],
    steps: [
      'Atur bench pada sudut sekitar 30–45°. Duduk dengan dumbbell di atas paha, lalu rebahkan badan sambil mengangkat dumbbell ke posisi di atas dada.',
      'Turunkan dumbbell terkontrol hingga siku sejajar atau sedikit di bawah bahu.',
      'Dorong ke atas dengan lintasan sedikit mengarah ke dalam hingga lengan hampir lurus.',
    ],
    tips: [
      'Sudut 30–45° menargetkan dada atas tanpa membuat bahu terlalu dominan.',
      'Pilih beban yang bisa dikontrol penuh saat turun, jangan dibanting.',
    ],
    mistakes: [
      'Sudut bench terlalu curam (di atas 60°) sehingga menjadi latihan bahu.',
      'Rentang gerak terlalu pendek.',
      'Dumbbell terlalu jauh ke samping sehingga bahu tertekan.',
    ],
  },
  {
    id: 'chest-fly', name: 'Chest Fly', category: 'Chest', level: 'Pemula', equipment: 'Dumbbell / kabel / mesin',
    muscles: ['Dada'],
    steps: [
      'Berbaring (atau berdiri jika memakai kabel), lengan terentang di atas dada dengan siku sedikit menekuk.',
      'Buka lengan membentuk busur ke samping hingga dada terasa teregang nyaman.',
      'Peluk kembali ke posisi awal sambil meremas dada.',
    ],
    tips: [
      'Gunakan beban ringan sampai sedang dan fokus pada peregangan serta kontraksi.',
      'Tekukan siku dijaga tetap sama sepanjang gerakan.',
    ],
    mistakes: [
      'Beban terlalu berat sehingga berubah menjadi gerakan press.',
      'Turun terlalu dalam sehingga bahu tidak nyaman.',
      'Siku diluruskan penuh yang membebani sendi siku.',
    ],
  },
  {
    id: 'push-up', name: 'Push Up', category: 'Chest', level: 'Pemula', equipment: 'Berat badan',
    muscles: ['Dada', 'Triceps', 'Core'],
    steps: [
      'Posisi plank tinggi, tangan sedikit lebih lebar dari bahu, badan lurus dari kepala hingga tumit.',
      'Turunkan dada hingga hampir menyentuh lantai dengan siku sekitar 45° dari badan.',
      'Dorong lantai hingga lengan lurus kembali.',
    ],
    tips: [
      'Kencangkan perut dan bokong agar pinggang tidak turun.',
      'Terlalu berat? Letakkan tangan di bangku atau lakukan dengan lutut menapak.',
    ],
    mistakes: ['Pinggang melorot atau pantat naik.', 'Kepala maju ke depan.', 'Siku terbuka lebar ke samping.'],
  },
  {
    id: 'dips', name: 'Dips', category: 'Chest', level: 'Menengah', equipment: 'Parallel bar',
    muscles: ['Dada bawah', 'Triceps', 'Bahu depan'],
    steps: [
      'Genggam bar, angkat badan dengan lengan lurus, bahu ditekan turun menjauhi telinga.',
      'Condongkan badan sedikit ke depan untuk fokus dada (tegak untuk fokus triceps).',
      'Turunkan badan hingga lengan atas kira-kira sejajar lantai, lalu dorong naik.',
    ],
    tips: [
      'Gunakan mesin assisted atau band jika belum kuat.',
      'Hentikan gerakan jika bahu terasa nyeri.',
    ],
    mistakes: ['Turun terlalu dalam sehingga bahu tertekan.', 'Bahu naik ke arah telinga.', 'Mengayun badan untuk mendapat momentum.'],
  },

  /* ============================ BACK ============================ */
  {
    id: 'deadlift', name: 'Deadlift', category: 'Back', level: 'Menengah', equipment: 'Barbel',
    muscles: ['Punggung', 'Hamstring', 'Glute', 'Trapezius'],
    steps: [
      'Berdiri dengan kaki selebar pinggul, barbel di atas tengah telapak kaki (hampir menyentuh tulang kering).',
      'Tekuk pinggul dan lutut, genggam barbel di luar kaki. Dada naik, punggung netral, kencangkan otot lat seolah “menyelipkan” barbel ke tubuh.',
      'Tarik napas dan kencangkan perut, lalu dorong lantai dengan kaki. Barbel bergerak lurus dekat tubuh.',
      'Kunci pinggul dan lutut di atas dengan berdiri tegak. Turunkan terkontrol: dorong pinggul ke belakang dahulu, lalu lutut menekuk.',
    ],
    tips: [
      'Barbel harus selalu dekat dengan tubuh sepanjang gerakan.',
      'Pelajari teknik dengan beban ringan sebelum menambah beban.',
      'Pertahankan tulang belakang netral, jangan menarik dengan lengan.',
    ],
    mistakes: [
      'Punggung membulat saat mengangkat.',
      'Barbel terlalu jauh dari tubuh.',
      'Pinggul naik lebih dulu daripada dada.',
      'Melengkung berlebihan ke belakang saat lockout.',
    ],
    guide: { title: 'StrongLifts – Panduan Deadlift', url: 'https://stronglifts.com/deadlift/' },
  },
  {
    id: 'barbell-row', name: 'Barbell Row', category: 'Back', level: 'Menengah', equipment: 'Barbel',
    muscles: ['Punggung tengah', 'Lat', 'Biceps'],
    steps: [
      'Berdiri dengan kaki selebar pinggul, lutut sedikit menekuk, condongkan badan dari pinggul hingga sekitar 45° dengan punggung netral.',
      'Genggam barbel selebar bahu dan tahan dengan lengan lurus.',
      'Tarik barbel ke perut bagian bawah dengan siku mengarah ke belakang, jepit tulang belikat.',
      'Turunkan terkontrol hingga lengan kembali lurus.',
    ],
    tips: [
      'Bayangkan menarik dengan siku, bukan dengan tangan.',
      'Jaga sudut badan tetap sama selama set.',
    ],
    mistakes: ['Menghentak dengan badan untuk membantu tarikan.', 'Punggung membulat.', 'Menarik terlalu tinggi ke arah dada.'],
    guide: { title: 'StrongLifts – Panduan Barbell Row', url: 'https://stronglifts.com/barbell-row/' },
  },
  {
    id: 'lat-pulldown', name: 'Lat Pulldown', category: 'Back', level: 'Pemula', equipment: 'Mesin kabel',
    muscles: ['Lat', 'Punggung atas', 'Biceps'],
    steps: [
      'Atur bantalan paha agar kaki terkunci, genggam bar lebih lebar dari bahu.',
      'Dada tegak, condong sedikit ke belakang, tarik bar ke dada bagian atas dengan siku mengarah ke bawah.',
      'Kembalikan bar terkontrol hingga lat terasa teregang penuh.',
    ],
    tips: [
      'Bayangkan memasukkan siku ke saku belakang celana.',
      'Jangan menyandar berlebihan, gunakan beban yang bisa dikontrol.',
    ],
    mistakes: ['Menarik bar ke belakang leher.', 'Mengayun badan untuk mengangkat beban.', 'Bahu naik ke telinga saat menarik.'],
    guide: { title: 'Lift Vault – Lat Pulldown Form', url: 'https://liftvault.com/exercises/lat-pulldown-form' },
  },
  {
    id: 'pull-up', name: 'Pull Up', category: 'Back', level: 'Menengah', equipment: 'Pull-up bar',
    muscles: ['Lat', 'Punggung atas', 'Biceps'],
    steps: [
      'Genggam bar dengan telapak menghadap ke depan, selebar bahu atau sedikit lebih lebar. Gantung dengan lengan lurus.',
      'Tekan bahu ke bawah, lalu tarik dada ke arah bar.',
      'Naikkan hingga dagu melewati bar, lalu turun terkontrol hingga lengan lurus penuh.',
    ],
    tips: [
      'Belum kuat? Gunakan mesin assisted, resistance band, atau latihan negatif (turun perlahan).',
      'Kencangkan core dan glute agar badan tidak berayun.',
    ],
    mistakes: ['Ayunan (kipping) tanpa kontrol.', 'Rentang gerak setengah, tidak turun penuh.', 'Bahu naik mendekati telinga.'],
    guide: { title: 'BarBend – Panduan Pull-Up', url: 'https://barbend.com/pull-up-guide/' },
  },
  {
    id: 'seated-cable-row', name: 'Seated Cable Row', category: 'Back', level: 'Pemula', equipment: 'Mesin kabel',
    muscles: ['Punggung tengah', 'Lat', 'Biceps'],
    steps: [
      'Duduk dengan lutut sedikit menekuk, dada tegak, genggam handle dengan lengan terulur.',
      'Tarik handle ke perut sambil menjepit tulang belikat.',
      'Kembalikan terkontrol hingga punggung terasa teregang tanpa membungkuk.',
    ],
    tips: ['Pertahankan dada tegak dan bahu rileks.', 'Tahan satu detik saat kontraksi.'],
    mistakes: ['Mengayun badan maju-mundur.', 'Bahu naik mendekati telinga.', 'Membungkuk saat membiarkan beban ditarik ke depan.'],
  },

  /* ============================ LEGS ============================ */
  {
    id: 'squat', name: 'Squat', category: 'Legs', level: 'Menengah', equipment: 'Barbel & rak squat',
    muscles: ['Paha depan', 'Glute', 'Hamstring', 'Core'],
    steps: [
      'Letakkan barbel di atas bahu bagian belakang (trapezius), kaki selebar bahu, ujung kaki sedikit keluar.',
      'Tarik napas dan kencangkan perut. Turun dengan menekuk pinggul dan lutut bersamaan.',
      'Lutut searah ujung kaki, tumit tetap menapak. Turun sampai paha minimal sejajar lantai sesuai mobilitas Anda.',
      'Dorong lantai dengan seluruh telapak kaki untuk berdiri kembali.',
    ],
    tips: [
      'Gunakan rak dengan safety bar atau spotter untuk beban berat.',
      'Pandangan lurus ke depan atau sedikit ke bawah.',
      'Atur kedalaman sesuai mobilitas, kontrol lebih penting daripada beban.',
    ],
    mistakes: ['Lutut masuk ke dalam.', 'Tumit terangkat.', 'Punggung membulat di dasar gerakan.', 'Pinggul naik lebih cepat daripada dada.'],
    guide: { title: 'Bodybuilding.com – Squat Tutorial', url: 'https://bodybuilding.com/fun/how-to-squat-tutorial.html' },
  },
  {
    id: 'leg-press', name: 'Leg Press', category: 'Legs', level: 'Pemula', equipment: 'Mesin leg press',
    muscles: ['Paha depan', 'Glute', 'Hamstring'],
    steps: [
      'Duduk dengan punggung dan pinggul menempel penuh di sandaran, kaki selebar bahu di tengah platform.',
      'Lepas pengunci, turunkan platform hingga lutut sekitar 90° tanpa pinggul terangkat.',
      'Dorong platform ke atas tanpa mengunci lutut dengan keras.',
    ],
    tips: ['Posisi kaki lebih tinggi menekankan glute dan hamstring, lebih rendah menekankan paha depan.', 'Tetap kendalikan fase turun.'],
    mistakes: ['Mengunci lutut dengan keras di atas.', 'Pantat terangkat dari jok.', 'Beban terlalu berat dengan rentang gerak pendek.'],
  },
  {
    id: 'romanian-deadlift', name: 'Romanian Deadlift', category: 'Legs', level: 'Menengah', equipment: 'Barbel / dumbbell',
    muscles: ['Hamstring', 'Glute', 'Punggung bawah'],
    steps: [
      'Berdiri tegak memegang barbel di depan paha, lutut sedikit menekuk.',
      'Dorong pinggul ke belakang, turunkan barbel dekat kaki hingga hamstring terasa teregang (sekitar bawah lutut).',
      'Jaga punggung netral, lalu dorong pinggul ke depan untuk kembali berdiri.',
    ],
    tips: ['Bayangkan menutup pintu mobil dengan pantat Anda.', 'Barbel meluncur dekat dengan kaki.'],
    mistakes: ['Membungkuk dari tulang belakang, bukan dari pinggul.', 'Lutut menekuk terlalu dalam (menjadi squat).', 'Barbel menjauh dari kaki.'],
    guide: { title: 'Barbell Logic – Cara RDL', url: 'https://barbell-logic.com/how-to-do-romanian-deadlifts/' },
  },
  {
    id: 'lunges', name: 'Lunges', category: 'Legs', level: 'Pemula', equipment: 'Berat badan / dumbbell',
    muscles: ['Paha depan', 'Glute', 'Hamstring'],
    steps: [
      'Berdiri tegak, ambil langkah panjang ke depan.',
      'Turunkan lutut belakang hampir menyentuh lantai, lutut depan sejajar pergelangan kaki.',
      'Dorong dengan tumit kaki depan untuk kembali ke posisi awal.',
    ],
    tips: ['Jaga badan tegak dan perut kencang.', 'Langkah cukup panjang agar lutut depan tidak jauh melewati ujung kaki.'],
    mistakes: ['Lutut depan masuk ke dalam.', 'Langkah terlalu pendek.', 'Badan condong ke depan.'],
  },
  {
    id: 'leg-curl', name: 'Leg Curl', category: 'Legs', level: 'Pemula', equipment: 'Mesin leg curl',
    muscles: ['Hamstring'],
    steps: [
      'Atur bantalan tepat di atas tumit dan pinggul menempel jok.',
      'Tekuk lutut sejauh mungkin, tahan sebentar saat kontraksi.',
      'Kembalikan terkontrol hingga kaki hampir lurus.',
    ],
    tips: ['Gunakan tempo lambat pada fase turun.'],
    mistakes: ['Pinggul terangkat dari jok.', 'Mengayun beban.', 'Rentang gerak terlalu pendek.'],
  },
  {
    id: 'calf-raise', name: 'Calf Raise', category: 'Legs', level: 'Pemula', equipment: 'Mesin / step / dumbbell',
    muscles: ['Betis'],
    steps: [
      'Berdiri dengan bola kaki di tepi platform, tumit menggantung.',
      'Naik setinggi mungkin pada ujung jari, tahan satu detik.',
      'Turunkan perlahan hingga betis teregang penuh.',
    ],
    tips: ['Gunakan tempo lambat dan rentang gerak penuh.', 'Betis bekerja baik dengan repetisi lebih tinggi.'],
    mistakes: ['Memantul tanpa kontrol.', 'Rentang gerak pendek.'],
  },

  /* ============================ SHOULDERS ============================ */
  {
    id: 'overhead-press', name: 'Overhead Press', category: 'Shoulders', level: 'Menengah', equipment: 'Barbel',
    muscles: ['Bahu', 'Triceps', 'Core'],
    steps: [
      'Letakkan barbel di bagian atas dada/klavikula, genggam selebar bahu, siku sedikit di depan barbel.',
      'Kencangkan bokong dan perut. Dorong barbel lurus ke atas, kepala sedikit mundur agar barbel lewat.',
      'Kunci lengan di atas kepala dengan barbel segaris di atas tengah telapak kaki.',
      'Turunkan terkontrol kembali ke atas dada.',
    ],
    tips: ['Kencangkan glute untuk mencegah punggung melengkung berlebihan.', 'Jangan menahan napas terlalu lama pada beban berat.'],
    mistakes: ['Punggung bawah melengkung berlebihan.', 'Barbel bergerak menjauh di depan badan.', 'Bahu tidak dikunci di atas.'],
    guide: { title: 'StrongLifts – Panduan Overhead Press', url: 'https://stronglifts.com/overhead-press/' },
  },
  {
    id: 'lateral-raise', name: 'Lateral Raise', category: 'Shoulders', level: 'Pemula', equipment: 'Dumbbell / kabel',
    muscles: ['Bahu samping'],
    steps: [
      'Berdiri dengan dumbbell di samping paha, siku sedikit menekuk.',
      'Angkat lengan ke samping hingga setinggi bahu, siku sedikit memimpin.',
      'Turunkan perlahan selama 2–3 detik.',
    ],
    tips: ['Beban ringan lebih efektif, bayangkan mengangkat siku bukan tangan.'],
    mistakes: ['Mengayun badan.', 'Mengangkat bahu (shrug).', 'Mengangkat terlalu tinggi di atas bahu.'],
  },
  {
    id: 'face-pull', name: 'Face Pull', category: 'Shoulders', level: 'Pemula', equipment: 'Kabel & tali',
    muscles: ['Bahu belakang', 'Punggung atas', 'Rotator cuff'],
    steps: [
      'Atur kabel setinggi wajah dengan tali, genggam kedua ujung dan mundur satu-dua langkah.',
      'Tarik tali ke arah wajah dengan siku tinggi, putar lengan luar di akhir gerakan.',
      'Jepit tulang belikat sebentar, lalu kembalikan terkontrol.',
    ],
    tips: ['Gunakan beban ringan dan tempo terkontrol.', 'Baik untuk kesehatan bahu dan postur.'],
    mistakes: ['Beban terlalu berat sehingga badan condong ke belakang.', 'Siku turun rendah, kehilangan fokus pada bahu belakang.'],
  },
  {
    id: 'rear-delt-fly', name: 'Rear Delt Fly', category: 'Shoulders', level: 'Pemula', equipment: 'Dumbbell / mesin',
    muscles: ['Bahu belakang', 'Punggung atas'],
    steps: [
      'Condongkan badan dari pinggul (atau duduk di mesin reverse pec deck), lengan menggantung dengan siku sedikit menekuk.',
      'Buka lengan ke samping hingga sejajar badan, jepit tulang belikat.',
      'Turunkan terkontrol.',
    ],
    tips: ['Beban ringan dengan banyak repetisi biasanya paling nyaman.'],
    mistakes: ['Mengayun badan.', 'Bahu naik ke telinga.'],
  },

  /* ============================ ARMS ============================ */
  {
    id: 'barbell-curl', name: 'Barbell Curl', category: 'Arms', level: 'Pemula', equipment: 'Barbel / EZ bar',
    muscles: ['Biceps'],
    steps: [
      'Berdiri tegak, genggam barbel dengan telapak menghadap ke atas selebar bahu.',
      'Curl barbel ke arah bahu dengan siku tetap dekat badan.',
      'Tahan sebentar di atas, lalu turunkan perlahan hingga lengan lurus.',
    ],
    tips: ['Fase turun 2–3 detik menambah stimulus.', 'Gunakan EZ bar jika pergelangan tangan tidak nyaman.'],
    mistakes: ['Mengayun punggung untuk membantu.', 'Siku bergerak maju.', 'Tidak turun hingga penuh.'],
  },
  {
    id: 'hammer-curl', name: 'Hammer Curl', category: 'Arms', level: 'Pemula', equipment: 'Dumbbell',
    muscles: ['Biceps', 'Brachialis', 'Lengan bawah'],
    steps: [
      'Berdiri dengan dumbbell di samping, telapak saling berhadapan (genggam netral).',
      'Angkat dumbbell ke arah bahu tanpa memutar pergelangan tangan.',
      'Turunkan terkontrol.',
    ],
    tips: ['Boleh dilakukan bergantian atau bersamaan.'],
    mistakes: ['Mengayun badan.', 'Siku bergeser ke depan.'],
  },
  {
    id: 'triceps-pushdown', name: 'Triceps Pushdown', category: 'Arms', level: 'Pemula', equipment: 'Kabel',
    muscles: ['Triceps'],
    steps: [
      'Berdiri menghadap kabel, siku menempel di sisi badan, genggam bar atau tali.',
      'Dorong ke bawah hingga lengan lurus, jepit triceps.',
      'Kembalikan terkontrol hingga siku sekitar 90°.',
    ],
    tips: ['Siku tetap diam, hanya lengan bawah yang bergerak.'],
    mistakes: ['Siku melebar atau bergerak maju-mundur.', 'Badan condong ke depan untuk mendorong beban.'],
  },
  {
    id: 'skull-crusher', name: 'Skull Crusher', category: 'Arms', level: 'Menengah', equipment: 'EZ bar / dumbbell',
    muscles: ['Triceps'],
    steps: [
      'Berbaring di bench, pegang EZ bar dengan lengan lurus di atas dada.',
      'Tekuk siku, turunkan bar ke arah dahi atau sedikit di belakang kepala, siku menunjuk ke langit-langit.',
      'Luruskan lengan kembali tanpa mengubah posisi lengan atas.',
    ],
    tips: ['Gunakan spotter atau beban yang aman untuk dikontrol.', 'Mulailah dengan beban ringan.'],
    mistakes: ['Siku melebar ke samping.', 'Beban terlalu berat sehingga bar sulit dikontrol.'],
  },

  /* ============================ CARDIO ============================ */
  {
    id: 'treadmill', name: 'Treadmill', category: 'Cardio', level: 'Pemula', equipment: 'Treadmill',
    muscles: ['Kaki', 'Kardiovaskular'],
    steps: [
      'Mulai dengan berjalan 3–5 menit sebagai pemanasan.',
      'Naikkan kecepatan ke tempo yang nyaman, kira-kira masih bisa berbicara pendek.',
      'Akhiri dengan 3–5 menit berjalan santai untuk pendinginan.',
    ],
    tips: ['Postur tegak, pandangan ke depan, ayunan lengan rileks.', 'Naikkan kemiringan sedikit untuk variasi intensitas.'],
    mistakes: ['Terus berpegangan pada pegangan treadmill.', 'Langkah terlalu panjang sehingga mendarat jauh di depan badan.'],
  },
  {
    id: 'cycling', name: 'Cycling', category: 'Cardio', level: 'Pemula', equipment: 'Sepeda statis / sepeda',
    muscles: ['Paha', 'Glute', 'Kardiovaskular'],
    steps: [
      'Atur tinggi sadel agar lutut sedikit menekuk saat pedal di posisi paling bawah.',
      'Mulai dengan tahanan ringan 3–5 menit sebagai pemanasan.',
      'Tambah tahanan atau kecepatan sesuai target, lalu akhiri dengan pendinginan.',
    ],
    tips: ['Jaga punggung netral dan bahu rileks.', 'Cadence stabil lebih baik daripada tahanan yang terlalu berat.'],
    mistakes: ['Sadel terlalu rendah sehingga lutut bekerja berlebihan.', 'Bahu naik dan tegang.'],
  },
  {
    id: 'rowing-machine', name: 'Rowing Machine', category: 'Cardio', level: 'Menengah', equipment: 'Mesin rowing',
    muscles: ['Seluruh tubuh', 'Kardiovaskular'],
    steps: [
      'Fase tarik: dorong dengan kaki dahulu, lalu condongkan badan sedikit ke belakang, terakhir tarik handle ke perut bagian bawah.',
      'Fase kembali: luruskan lengan, condongkan badan ke depan, baru tekuk lutut (urutan terbalik).',
      'Pertahankan ritme stabil dan napas teratur.',
    ],
    tips: ['Sebagian besar tenaga datang dari kaki, bukan dari lengan.'],
    mistakes: ['Menarik dengan lengan sebelum kaki selesai mendorong.', 'Punggung membulat di akhir tarikan.'],
  },
  {
    id: 'jump-rope', name: 'Jump Rope', category: 'Cardio', level: 'Pemula', equipment: 'Tali skipping',
    muscles: ['Betis', 'Kardiovaskular', 'Bahu'],
    steps: [
      'Pegang gagang di samping pinggul, siku dekat badan.',
      'Putar tali dengan pergelangan tangan, bukan seluruh lengan.',
      'Melompat rendah dan mendarat dengan bola kaki secara lembut.',
    ],
    tips: ['Mulai dengan interval pendek, misalnya 30 detik kerja dan 30 detik istirahat.', 'Gunakan permukaan yang sedikit memantul bila memungkinkan.'],
    mistakes: ['Melompat terlalu tinggi.', 'Mendarat dengan tumit yang keras.'],
  },
];
