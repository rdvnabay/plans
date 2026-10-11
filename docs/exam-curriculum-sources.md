# Exam curriculum catalog

The exam module's built-in catalog is a curriculum-aligned study outline for the 2026-2027 academic year, using the latest published 2026 exam guides as the exam-structure reference. It is not an official promise that every listed subtopic appears in an exam, nor a substitute for the candidate guide for the year a student will sit the exam.

## Source policy

- **LGS:** use the current MEB central-exam guide and grade 8 learning outcomes. MEB defines the tested subjects and states that the exam is based on grade 8 curricula; the app arranges those outcomes into familiar study topics.
- **TYT and AYT:** use the current ÖSYM YKS guide and test booklets to define the tested sessions/areas. Individual topic names are a curriculum-aligned study breakdown maintained by PersonalHub; ÖSYM's guide should be checked for the official exam structure. The 2026-2027 plan also references the Türkiye Yüzyılı Maarif Modeli, which MEB says is being applied to high-school grades 9, 10 and 11 in that academic year.
- **KPSS:** this catalog covers the General Ability–General Culture session (Turkish, Mathematics/Geometry, History, Geography, Citizenship, and Current Affairs). It does not claim to cover KPSS A Group, Education Sciences, ÖABT, or DHBT. Check the current ÖSYM guide for the session and official scope.

## Official references checked

- MEB, [2026 LGS central-exam guide announcement](https://www.meb.gov.tr/2026-lgs-kapsamindaki-merkezi-sinav-icin-basvuru-ve-uygulama-kilavuzu-yayimlandi/haber/40200/tr): tested subjects and grade 8 curriculum basis.
- MEB, [2026-2027 secondary education curriculum plans](https://tymm.meb.gov.tr/taslak-cerceve-planlari/ortaogretim) and [Türkiye Yüzyılı Maarif Modeli course programs](https://tymm.meb.gov.tr/ogretim-programlari/ortaogretim): current implementation year and the new grade-level themes.
- ÖSYM, [2026 YKS guide](https://www.osym.gov.tr/2026yuksekogretim-kurumlari-sinavi-yks-kilavuzu) and [2026 YKS question booklets](https://www.osym.gov.tr/2026yks-tyt-ayt-ve-ydt-temel-soru-kitapciklari-ve-cevap-anahtarlari): official test areas and current exam implementation.
- ÖSYM, [2026 KPSS Lisans announcement and guide links](https://www.osym.gov.tr/2026-kamu-personel-secme-sinavi-kpss-lisans-basvurularin-alinmasi): official session structure and candidate-guide reference.

The catalog is centralized in `PersonalHub.Infrastructure/Data/ExamCurriculumCatalog.cs`. SQL startup seeding upserts known subjects and topics while preserving user-created entries; the in-memory repository uses the same catalog. Stable IDs are retained for known legacy topics where possible so existing study-session history continues to resolve.
