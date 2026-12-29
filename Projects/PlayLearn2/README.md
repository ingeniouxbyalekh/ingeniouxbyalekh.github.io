# PlayLearn — Unified Classroom

A static website for OUTR UG and PG students. The existing Firebase project
`playlearn-cb8c1` and original Realtime Database endpoint are unchanged.

## What's new

- One actual classroom: `Classroom/index.html`. Overview, Notes, Previous Papers,
  eBooks, Syllabus and Announcements are views of this same page.
- Old semester HTML URLs are tiny redirect pages for old bookmarks (including
  old timetable links, which now open Overview). They contain no duplicated
  dashboard implementation. The original four syllabus PDFs are retained.
- Existing MTech CSE = PG → MTech CSE, four semesters and all original subjects.
- Admin can add UG/PG branches (1–12 semesters), subjects, resource URLs,
  announcements, and one PNG dashboard banner. The Firestore editor can manage
  subjects/resources/announcements for every branch. Existing academic data is
  read from RTDB until migrated; Firestore updates take precedence.
- Students choose their branch and semester in registration, account settings,
  or the classroom. Every branch uses the same responsive interface.
- No timetable or scrolling timetable. Dashboard hero is a single shared
  PNG banner, with an original default presentation until one is uploaded.
- No AI data-lake files, imports or PLDL tracking calls. The original operational
  RTDB activity/device records used by admin were kept for compatibility;
  deleting old data-lake collections in Firebase is a separate action.
- Legacy account, purchases, checkout, profile, support, and executive workflows
  are retained and visually refreshed. Current CSE products are free; if a
  legacy CSE product becomes priced, classroom links respect the existing
  purchase IDs in the UI. Direct-link security requires a server-side gate.

## Run / host

No bundler or compile step. Open via a static web server, not file://:
```bash
python3 -m http.server 8000
```
Go to http://localhost:8000 (or upload the contents of PlayLearn to your
existing hosting directory). The Firebase SDK CDN and network access are needed
for live functionality. The classroom has a local CSE subject/syllabus fallback
when Firestore is inaccessible.

## One-time Firebase setup (required before new Firestore writes)

1. In Firebase Console for **playlearn-cb8c1**, create the default Firestore
   database if it does not exist. Do not create a new Firebase project.
2. Enable Google sign-in in Firebase Authentication and ensure your deployment
   hostname is authorized. Your existing Google admin account can be used.
3. Review and publish the supplied `firestore.rules`. **If you already have
   rules for other collections, merge only the PlayLearn matches, and preserve
   your existing rules.** Never enable unrestricted writes or public access to
   the private migration backup. Review `firestore.indexes.json`: blob
   field index exemptions are recommended, not required for normal operation.
   Do not blindly overwrite unrelated existing index configuration.
4. Assign the trusted Firebase Auth administrator the custom claim
   `playlearnAdmin: true` (or assign an executive `playlearnEditor: true`).
   This must happen outside the browser using the Firebase Admin SDK, e.g.:
```bash
cd tools
npm install
# Use trusted Google Application Default Credentials with Firebase Admin access.
# Never upload a service-account credential to GitHub or host it with the website.
node grant-role.mjs YOUR_ADMIN_EMAIL admin
# Optional: node grant-role.mjs EXECUTIVE_EMAIL editor
```
   The account must already exist in Firebase Authentication (sign in using
   Google once). Sign out and sign in again after the claim is granted.
5. Open `admin.html` and sign in with your existing admin account. In Classroom
   management, select **Connect Firebase account** using the authorized Google
   account. Branch, banner and migration controls will unlock.
6. The migration button requires your authenticated admin to have **root read**
   access to the existing RTDB. If the current RTDB rules do not permit it,
   add a privileged read rule for the trusted admin claim while retaining your
   existing rules. E.g., the expression `auth != null && auth.token.playlearnAdmin === true`
   can grant that privileged read access. Review the production rules before
   editing; do not open the database publicly.

## Firebase storage layout

| Collection | What it holds |
| --- | --- |
| pl_branches | UG/PG, names, semester counts |
| pl_subjects | Branch-scoped and semester-scoped subject records |
| pl_materials | Notes, PYQs, eBooks, syllabus URLs; Firestore overrides legacy |
| pl_announcements | Non-confidential branch/semester announcements |
| pl_settings/banner | Pointer to one PNG (up to 5 MiB), shared by every dashboard |
| pl_banner_assets | Chunked PNG assets, written before the shared pointer is published |
| pl_settings/academic | Academic material cutover metadata |
| pl_student_preferences | Firebase-authenticated user's own selected classroom |
| pl_migrations | Admin-only manifest; chunks subcollection holds complete RTDB export |

The new academic collections use Firestore. The public catalog stores public
academic URLs only; do not put private links or personal info into announcements.
Legacy password users have local classroom preferences and retain their original
RTDB account record; Google-authenticated students can also use Firestore preferences.

## Copy from Realtime Database to Firestore

Admin → Classroom management → Database migration → check the confirmation box
→ **Copy Realtime Database to Firestore**.

The button:
1. Reads the complete RTDB root using the existing project's configuration.
2. Serializes the exact RTDB export, including priorities, to UTF-8 JSON.
3. Writes the data as ordered, admin-only base64 chunks under a unique Firestore
   migration ID (avoiding the per-document size limit).
4. Reads every chunk back from Firestore and verifies it, with SHA-256 metadata. It also writes an organized admin-only tree copy under each migration: `pl_rtdb_trees/{root}/pl_rtdb_records/{child}`, with source keys and native Firestore values where compatible, JSON or chunks otherwise.
5. Seeds MTech CSE branches/subjects without overwriting newer edits, imports
   recognizable legacy academic links into pl_materials without overwriting
   Firestore records, and enables the Firestore-only source for those links.
6. Marks the migration complete. No original RTDB record is deleted or changed.
   Repeat runs get a new private backup; existing Firestore edits win.

Pause writes on old deployments during this operation for a consistent snapshot.
If the copy is interrupted, the manifest may say copying/backup_verified;
source RTDB data remains intact and the academic link cutover only occurs after
the copy is verified and imports complete. Use the displayed migration ID to
retrieve the complete data later:
```bash
cd tools
node export-backup.mjs MIGRATION_ID realtime-private-export.json
```
This backup includes original account records, which may contain plaintext
legacy passwords. It is a private migration archive, not a public collection.
Keep it access restricted and never publish the exported JSON.

**Important transition limit:** This is a staged migration, not a complete
replacement of legacy authentication/commerce. New classroom catalog data is
Firestore-backed, and the button copies *all* RTDB data as a verified private
archive. The old account/password system, purchases, payments, sessions,
feedback, support and targeted notifications still operate against RTDB. A
future Firestore-only release requires migrating those workflows and moving
legacy passwords to actual Firebase Authentication with secure server-side
authorization. Do not turn off RTDB yet. Existing legacy logins must be kept
working until that transition is implemented. The old system's client-side
password checking and browser-side checkout verification are pre-existing
security limitations; do not take real payments or expose private data without
proper server-side security.

## Banner

Recommended image: 1600 x 420 PNG (any aspect ratio accepted, displayed without
cropping), maximum 5 MiB. In the admin Banner tab upload the file, optionally
enter descriptive alternative text, then publish. No per-branch banners.
Remove banner resets every dashboard to the default hero.

## Notes

No credentials or service account key are bundled. Firebase web configuration is
the original public web config. The source is intended to be hosted as a static
website. The tools directory is for the project owner; do not publish it on the
public site. Test against your real Firebase rules after deployment.

## Validation performed on this package

All local JavaScript and inline script syntax checked; all static script, stylesheet,
and image references and duplicate HTML IDs checked. The four original syllabus
PDFs match their source hashes. An isolated mock Firebase test verified catalog
fallback, all 19 original subjects, additional UG data, Firestore override and
deletion behavior, announcement filtering, complete migration backup round trip,
source preservation, link cutover and multi-chunk banner data round trip.
Browser visual and production Firebase tests were not possible in the build
environment; verify actual rendering and permission rules after deployment.
