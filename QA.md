# Release 0.40.0 — web roles and early-morning weekday OT

Node22.23.0 production build, UAT-client TypeScript and full421 tests pass (0 failed/skipped/cancelled). Seven new tests cover early-morning/evening boundaries, selected weekday rates on Saturday, half-hours/future/overlap checks; structured role persistence with stable IDs and immutable old money/seed/payroll/schema; real assigned-team approvals; demotion dependency guards; CEO-only HR and no self/CEO grants; old Entra and roleless token support; readonly/proof/CAS/replay checks; signed route transitions and HR-officer disable/restore with old-token denial.

Actual Chromium runs production main.ts and template with signed synthetic APIs: CEO changes Junior to Senior, old Junior claim obtains the assigned menus, CEO appoints HR, new HR only sees permitted Junior/Senior choices, demoted Senior loses inbox on refresh, CEO disables/restores the existing HR officer, and the unchanged native OT form submits01:00–03:00 as2 weekday hours. Mobile390 has no document overflow. No real SharePoint/Entra/Teams/mail or deployment. Browser tests use normal Chromium web security; MSAL/transport are synthetic only.

Existing route tests now expect current-role OT/registry reads before non-CEO business authorization. They retain denied responses, origin/method/query/body checks and no unauthorized Payroll access. CEO finance still checks signed Entra role before storage. Direct profile parser tests preserve the explicit legacy workbook injection. Application changes use existing OT CAS, WorkflowAudit and Employees.ExpectedRole, schema35 and12Functions. MasterData remains seed; no Excel replacement or automatic role elevation for unchanged staff. Role changes do not rewrite frozen request routes/money or Payroll/slips. The runtime and Node dependencies are unchanged.

# Release 0.39.0 — guided workspace and staged tax form

Node22.23.0 production build, UAT-client TypeScript check and full414 tests pass (zero failure/skipped/cancelled). Actual Chromium renders the production template and main.ts with stub authentication and signed synthetic APIs: all four roles, five tax steps, missing-field routing, calculate/preview without commit, explicit save preserving employee selection, next-page period propagation, and 390px mobile with no page overflow. Production-main synthetic flow also sets HR insurance, saves automatic tax, verifies Payroll SSF875, and completes two payment/company-PDF/private-mail results after a single explicit confirmation; preview sends nothing and accepted results remain blocked. No company workbook write, real message or deployment.

Changes are UI/validation/navigation only. Backend and shared calculation/security source files are byte-identical to0.38 except the health release marker. Existing tax-first-plan UI test harness now stubs the new presentation module; original selection assertions retained. No dependency, endpoint, Excel schema, policy permission or environment change. Guide navigation never calls a commit action. No example financial value is inserted by the new help text.

# QA รุ่น0.38

ทดสอบ production main.ts ผ่าน HappyDOM กับ API ที่ลงนามและ structured OT จำลอง ไม่เชื่อมMicrosoft/SharePointจริง ทดสอบHRตั้งสถานะประกันสังคม CEOตั้งแผนและPayrollเติมยอด กดยืนยันครั้งเดียวแล้วจ่าย/ออก/ส่ง2คน หยุดหลังคนแรกและlost-responseแล้วทำต่อโดยไม่ส่งซ้ำ หมายเหตุHappyDOMมีข้อจำกัดnumeric-stepแบบbinary จึงใช้step=anyในตัวทดสอบหน้าจอเท่านั้น การตรวจจำนวนเงิน/ทศนิยมใช้backendจริง

# QA — release 0.33.0 (27 November 2026)

- HR/CEO can read current four OT rates and full effective schedule in the registry; Junior/Senior registry access and HR financial/salary access remain denied. No Payroll read for registry/rate operations.
- New hire optionally carries initial rates in the same Employee event/save. Existing schedules can be corrected with version proof and fixed boundaries, or latest schedule extended with a new effective date. Preview includes old/new rates and reason; immutable audit, CAS and replay preserved.
- Request AppliedRate/Amount/Version/status/manager/HR proofs and existing closed Payroll/payment/issued-slip snapshots remain unchanged. New or explicitly recalculated requests use the applicable work-date rate. Seed MasterData and financial file bytes remain unchanged by rate edits.
- Compatibility: older CEO rate append intents and employees created without rates remain supported. Missing optional international column retains hourly×8 semantics when the in-memory view adds the column. Explicit international daily rate is never multiplied again.
- Eleven new backend tests cover role/privacy, all4 current rates, HR correction, future/old intervals, atomic initial rates, absent/invalid data, decimals/bounds, forged inputs, replay/CAS/failure, signed HR-officer routes and frozen financial documents. Existing two CEO-only rate assertions updated for the authorized HR grant; other financial-denial assertions retained.
- Full Node22 suite:349 passed,0 failed/skipped/cancelled. Final Node22.23.0 production build/UAT-client typecheck passed; focused32 tests passed with0 failures. Full349 suite passed before release-marker-only changes. New controls have unique IDs and one shared rate input set.
- Actual main.ts shell with MSAL + signed in-process Microsoft mocks in HappyDOM covers HR auto-load/current-rate table, prefilled correction/confirmation/commit/history, unchanged old OT, future-vs-current dates, new hire with initial rates, Junior denial and HR Payroll denial. HappyDOM binary-remainder decimal-step artifact is normalized to step=any ONLY in the test harness; production inputs keep .01 and backend tests enforce cents/bounds. This is DOM integration, not a native browser/real Microsoft test. Existing HR Reject shell also passed.
- No new API Function/dependency, live Excel column/migration or Environment/Entra/Flow change required. No deployment/company write/real notification sent by assistant.

# QA — release 0.32.1 (27 November 2026)

- HR/CEO may edit EmployeeCode using existing preview/commit registry flow. Required safe explicit code, max200, case-insensitive uniqueness across composed current registry including former/offline employees. Omitted code from older clients preserves current code. Existing creation remains compatible.
- Keeps EmployeeId, Entra OID, roles, request ownership/versions/approval proofs/rates/periods, financial data and MasterData seed unchanged. One audited OT CAS via existing Employee event, with previous/current code, actor/time/reason; CAS/replay protection.
- Corrected code appears in current profile/inbox/registry/draft Payroll. ContractNumber remains separate. Submitted OT summary content becomes stale and needs HR resubmission before CEO confirmation; totals and approval evidence unchanged. Closed Payroll and issued slips/exports retain frozen code.
- Nine backend regressions include permissions/forged fields, uniqueness/edit/create, old-client compatibility, lost reply/replay/CAS, original ownership/immutable sources, submitted summary, signed HR-officer routes and issued-slip/closed-export snapshots.
- Actual main.ts shell in HappyDOM with signed synthetic routes verifies prefilled single edit/create field, duplicate feedback, old→new preview, commit/table/history refresh, independent contract field and same employee login/OT after rename. Existing HR-rejection shell also checked. No real-browser or Microsoft test claimed.
- Production Node22.23.0 build and UAT-client TypeScript passed. Full suite 338 passed, 0 failed/skipped/cancelled, including nine new code-edit regressions. HR code-edit and HR-rejection main.ts shell integrations passed. No added dependency/API function/Excel column or migration. No deployment or company data write performed.

# QA — release 0.32.0 (27 November 2026)

- HR-only single-request rejection of exact ManagerApproved version with assigned-manager evidence; mandatory bounded reason, exact input keys, fixed actor, explicit period, conditional save and durable idempotency. Closed/frozen periods and HRVerified/Paid/Cancelled/PendingManager rows denied.
- Atomic existing-workbook patch changes only Status/Version, appends HR Rejected Approval + HRRejected Audit; preserves request details, manager evidence, ID/period/SubmittedAt and other rows. Active summary snapshots superseded for renewed review.
- Existing owner edit/resubmit recalculates and requires approval again. Safe rejection history in owner/HR views. Signed HR-officer workflow verified.
- Teams outbox in same save; reason from persisted approval/audit proof, bound to exact version/operation, HTML escaped, pinned employee. Obsolete notices cancel; replay cannot duplicate queue/send. No schema/dependency/API-function addition.
- Production main.ts shell in HappyDOM: HR navigation/auto-load, mandatory reason, confirmation, escaped text, lost successful reply with identical-key retry, one simulated Teams message, employee reason/edit form, CEO read-only. DOM integration only; no real browser or Microsoft delivery test.
- Full Node22 suite: 329 passed, 0 failed/skipped/cancelled. Node22.23.0 final production build and UAT-client typecheck passed. Final focused tests 49/49 passed, including multiline HR reason escaping. Both HR-rejection and existing projects/team native-event shell harnesses passed (synthetic clock pinned). No assistant deployment, company workbook write or real Teams/email sent.

# QA — release0.31.3 (26 November2026)

- Display wording only: ต่างจังหวัด→นอกสถานที่ for weekday/holiday allowances across employee request/list/approval, Team, HR review, OT summary, proxy form, CEO rate fields and the existing Thai column title in generated Payroll Excel. Existing report layout and grouping are unchanged.
- Exact baseline comparison of138 TS/HTML/MJS/JSON source files allows only that literal label substitution plus release0.31.3 markers. Calculation, stored claim codes PROV_WEEKDAY/PROV_HOLIDAY, OTRates fields, amounts, units, employee rates, workflow, database schema and permissions remain unchanged. This release does not implement the proposed holiday4-hour threshold.
- Node22.23.0 production build and UAT-client TypeScript check passed (production build also passed on Node24.22.3). Existing67 relevant OT/my-OT/team/HR review/proxy/payroll/closed export tests passed, zero failed/cancelled/skipped. No tests added for the text-only change; no dependency or API Function added. The full318 suite previously passed0.31.2 and was not rerun for this label change.
- Checked all changed source labels, generated production HTML and export header: new weekday/holiday terms present and old display term absent. Immutable company documents already issued/downloaded are not rewritten. No assistant deployment, company workbook access/write or real notification sent.
- UPDATE_OFFSITE_LABEL_TH.md and cumulative UPDATE_FROM_0.31.2/0.31.1/0.31/0.30/0.29/0.28/0.27/0.26 explain installation; original Excel storage names need no edit and existing OT needs no resubmission.

# QA — release0.31.2 (20 November2026)

- Fix client-only auto-load race after changing Team project/month/basis/all-period filters. The root shell registers auto-load before the Team reset listener. A native event may checkpoint microtasks between callbacks; queueMicrotask started the read before reset invalidated its epoch, so the response was discarded. Manual refresh worked as the user observed. setTimeout(drain,0) now defers reads until the full event dispatch completes; latest queued navigation, busy serialization, access checks and logout cancellation remain.
- Reproduced original compiled code failure in the native-checkpoint regression before editing. Two new regressions cover checkpoints and busy/latest/logout/permission/disabled controls. Node22.23.0 production build, UAT-client typecheck and full318 tests pass with zero failed/cancelled/skipped. No new dependency, endpoint or backend calculation/authorization/schema change.
- Real main.ts plus production feature modules were exercised in HappyDOM with a mocked MSAL client and strict signed UAT routes using the HR-officer identity. Captured actual filter listeners were invoked in registration order with microtask checkpoints. Tests navigate Team, auto-load3h total, filter first1h/second2h, change month to zero results, switch all periods and work-date basis, return all-project3h, then busy-lock/re-enable and logout clear. No manual Team refresh or manually enabling loader buttons. This is deterministic code/DOM testing, not a native browser/device validation.
- Earlier DOM tests dispatched all change listeners within one JavaScript stack and did not model native listener microtask checkpoints, so they missed this timing case. Existing316 tests remain as regression; company workbook contents, job links, statuses, notifications and payroll calculation logic unchanged. No assistant deployment or company data write.

# QA — release 0.31.1 (20 November 2026)

- Fixed production shell omission: projects-load was absent from main.ts shared role/busy controls, left disabled after verified HR/CEO workspace open, so automatic navigation silently skipped the empty catalog. A complete typed FEATURE_LOADS registry now drives both navigation and all load-button controls. Backend access and workbook behavior are unchanged.
- Node22.23.4 production build passed; full316 tests passed with zero failed/cancelled/skipped. Added regression exercises actual syncFeatureLoads across every non-profile feature, verified Junior/Senior/HR/CEO roles, initial locked state, busy locking/unlocking, expired access and logout. No dependency or direct API Function added.
- Reproduced original0.31.0 main.ts failure with the same shell harness at the disabled project loader after signed HR-officer workspace verification. Fixed actual main.ts passes initialization, profile verification, project navigation auto-load, empty catalog/form rendering, project preview/commit, busy suppression/re-enable and logout clearing. Harness uses HappyDOM, standard Option shim and only a mocked MSAL transport; production modules and signed UAT routes execute. No controls are manually enabled by the harness. No visual browser/device or real Microsoft validation claimed.
- The earlier feature-module DOM test manually enabled loader buttons and therefore missed this shell integration fault. That limitation is now covered by the full application-shell regression. Existing315 backend/data/privacy/payroll/PDF tests retained. No assistant deployment/company write or external notification.

# QA — release 0.31.0 (20 November 2026)

- Node.js 22.23.4 production build and separate UAT-client TypeScript check passed. Full **315 tests passed, zero failed/cancelled/skipped** (302 prior tests plus 13 new project tests). No new dependency, direct API Function, workbook column/sheet, Microsoft permission or environment flag. Existing 12 API Functions retained through the authenticated profile projects view.
- Project catalog and request links use typed, chunked, hashed, versioned AuditLog events in the existing OT workbook. Ledger verification rejects missing parts, invalid hashes, broken revisions, missing subjects and inconsistent actor/intent. Stable generated IDs survive rename/code/status changes; submission and selection name snapshots remain auditable. Open choices are required after initial catalog creation; legacy unclassified requests remain valid.
- Management/classification previews bind fresh Master/OT source versions and selected request/link versions. HR/CEO-only origin/JWT/writeflag/idempotency/CAS validation; one atomic workbook write; no partial classification; same-key lost-reply recovery; duplicate codes and invalid/formula text rejected. Fifty-item legacy classification changes only AuditLog, preserving Requests, approvals, review proofs, cycles and untouched workbook parts. Metadata classification sends no notification.
- New batch, owner correction, CEO proxy and all old decision flows tested. Existing assigned closed work can be retained by an own-request edit, but cannot be cleared through that path. Metadata-only HR classification can tag paid/closed history without reopening business records. A full signed UAT payroll/payment/company-slip scenario was then classified/renamed/closed: request and payroll rows, summary, generated PDF bytes and captured mail outbox remained equal.
- Senior scope filtering precedes project/month/all-period grouping. Same project across departments does not reveal other-team rows, totals, reasons or catalog-only names. Explicit project report includes scoped work reasons; the prior default Team response still excludes reasons. Junior management denied before data access; officer HR management remains role-checked; no private salary field added to team output.
- Actual client modules executed in HappyDOM with the strict signed in-process UAT runtime: HR creation/preview/commit and lost-reply retry, legacy metadata classification without reapproval, employee selection/submission, Senior batch approval, month/project/all-period auto-load, same-project team privacy, renamed display/original submission snapshot, closed selection rejection, management denial and logout clearing. This is DOM/code verification, not visual browser/device/Windows testing.
- No assistant deployment, real Microsoft login/permission/environment/SharePoint write, company financial reconciliation or real message/email delivery. User installation and checking existing company records remain required. UPDATE_PROJECT_WORKLOAD_TH.md explains staged upload, first-catalog activation and optional legacy tagging; existing workbook capacity remains bounded.

# QA — release 0.30.0 (17 November 2026)

- Node.js22.23.4 production build and separate UAT-client TypeScript check passed. Full **302 tests passed, zero failed/cancelled/skipped**. Added8 manager-approval tests; no dependency, workbook schema, direct API Function or Microsoft permission added. The prior noon cutoff/bank/performance/PDF/email behavior remains under regression.
- Backend approveBatch validates1–50 distinct request/version selections using the same canDecide assignment/role/self restrictions as single decisions; all selected cycles must be open. One conditional workbook commit updates only selected status/version, adds individual Manager approval/audit evidence and a batch proof. No partial business commit when any row fails. HR still checks exact per-request versions/proof.
- Per-batch operation hash covers actor/canonical selection/comment; replay checks stored marker and individual proof, returns original result after later HR processing, and does not recreate approvals/intents. Coverage includes50 rows, malformed/duplicate/forged/stale/missing/inaccessible/self selections, Junior/HR/unrelated-Senior denial, CEO assigned Senior inbox, closed/frozen cycle, CAS conflict, lost reply after commit, corrupt proof and changed operation-key reuse.
- Notification intent is included in the same OT save, grouped by owner/period. One request claims at most one Pending notice. A narrowly scoped dispatchApprovalBatch action allows only the original Senior/CEO actor's committed batch; existing durable Sending/Accepted/Unknown rules remain. The client drains remaining Pending owners through individually authenticated requests, stops on unknown/failure, and separates notification problems from committed approval. No general HR notification permission is granted to Senior, no detached background task or replay of uncertain mail/Teams sends.
- Actual setupOT/client module interactions were tested in HappyDOM against the signed in-process UAT runtime: checkbox selection/totals, partial select state, select-all50 and deselect, preview/back with no mutation, global busy guard, lost-reply same-key recovery, HR eligibility, stale selection refresh, read-only state, CEO multiple owners, text-only display and logout clearing. This is code/DOM simulation, not a live browser/device or real Microsoft delivery check.
- No assistant production deployment, permission/environment change, company Excel write, actual message or payment was performed. UPDATE_MANAGER_APPROVAL_TH.md describes user deployment and use; the package contains no company workbook, credential, node_modules or build directory.

# QA — release 0.29.0 (16 November 2026)

- Production build and separate UAT-client TypeScript check passed on Node.js22.23.4. Full **294 tests passed, zero failed/cancelled/skipped**. Five new cutoff tests plus existing cycle/year tests updated to the Bangkok-noon boundary. No dependency, direct API Function, workbook column or permission added.
- One shared submission-period function now routes new single/batch/CEO proxy submissions and cycle defaults at exactly25th12:00:00+07:00; work-month and Payroll calendar-month selectors remain unchanged. Test cases include1ms before/at/after, UTC/equivalent local timestamps, midnight after cutoff, December/January, leap February, January, explicit historical selectors and rejection beyond2100.
- In-memory workbook integration verifies request-time routing after a page opened before noon, all-or-nothing batch validation, preserved original period/row/Cycles metadata, legacy policy-version compatibility, idempotent retry across cutoff, no browser PayrollPeriod override, frozen-cycle denial, original-period edit and manager approval after cutoff. Existing financial-history/PDF/mail/auth/CAS/cache regressions all pass with fictional data.
- Date-only Cycles StartDate/EndDate remain legacy accounting references26–25 for compatibility; new rows record25-noon-bangkok-v29. Existing rows are never migrated on read. Noon switches new submissions; Payroll freezing and edit/cancel/approval permissions keep their existing explicit workflow.
- PDF downloads are already implemented and are independent of PAYSLIP_EMAIL_ENABLED. No flag was enabled or permission expanded. Updated the company-slip help text to avoid falsely asserting email is always disabled; UPDATE_NOON_PDF_TH.md explains real closing/payment/opening/issue/download, optional email enablement and the separate25th reminder Flow timing.
- No real tenant/deployment/SharePoint write/payment/Flow schedule/environment/email was changed or verified by the assistant. No browser/device/Windows execution or production latency result is claimed. Deployment is a user step; the code tests do not validate company payroll amounts or bank transfers.

# QA — release 0.26.0 (12 November 2026)

- Node.js22.23.4: production build and UAT-client TypeScript check passed; full **270 tests passed, zero failed/cancelled/skipped**. Node.js24.22.1: production build/typecheck and ten new targeted directory-onboarding tests passed. No dependency added;12 API Functions/17 panes retained.
- Added10 tests for exact corporate UPN/mail lookup through production Vercel federation; explicit flag/default-off; foreign domains/query injection/missing assertion; zero/multiple/guest/disabled/admin/mismatched/malformed accounts; token/permission/network/429/redirect/oversize failures with safe errors; signed HR preview/commit; immutable account proof and existing ledger/CAS; profile and own-OT access for a newly mapped roleless Junior; denial before lookup/store for ordinary users; unregistered-user denial; no elevation to CEO; replaced account invalidates preview; duplicate email/OID; forged browser OID/role; replay before directory outage; stale preview; offline creation without network; contact edit never rebinds; no manual OID field in production HTML.
- Existing HR creation fixtures/integrated payroll regression now inject a synthetic server-side account resolver rather than supplying an OID from browser values. Existing create audit events with stored OIDs are still read unchanged. UAT strict in-process transport includes one exact fictional directory lookup; production API does not import UAT. The existing optional UAT scenario remains27 checks.
- Directory access is read-only Microsoft Graph User.Read.All Application consent. Requested properties are id/displayName/userPrincipalName/mail/userType/accountEnabled; no user/password/license/app-role write grant, no token email claim authorization, and no changed Senior/HR/CEO grants. Staff admission remains pinned company tenant + immutable OID + active/portal/role registry checks. See SETUP_EMAIL_ONBOARDING_TH.md for the one-time Assignment required / admin-consent policy setup that makes a new Junior's login possible without per-user assignments.
- Tests use fictional in-memory workbooks and mock Microsoft responses. No real Microsoft permission/Assignment setting/env/deployment/directory lookup/new employee was changed or verified by the assistant. No browser visual/device/Windows execution claim. The user's earlier real two-request write/read and reported Senior/HR success are separate user evidence, not evidence of this new directory route.
- UPDATE_FROM_0.25 contains every changed source/test/setup file needed from the published0.25 base; backend is the full source package. No company workbook, roster, screenshot, credential, node_modules or build directory is shipped. Existing company data and immutable slips are not rewritten by deployment.

# QA — release 0.25.0 (11 November 2026)

- Production build, separate UAT-client TypeScript check, and full regression suite passed on Node.js22.23.4: **260 tests passed, zero failed/cancelled/skipped**. The same full260 tests and build passed on Node.js24.22.1. These are code/in-process service tests; they do not certify a real SharePoint write or real financial payout.
- Six correction tests cover owner-only edit/cancel, recalculation and overlap exclusion, preserved ID/submission/cycle/approver, mandatory correction reasons, immutable before/after audit, preview and etag invalidation, failed/uncertain write replay, no duplicate notice, cancelled resubmission, Thai maximum-size history, signed HTTP access, and frozen/closed/paid denial.
- Correcting one HR-verified request preserves the previous shared HR-batch evidence for other unchanged requests. A submitted/confirmed CEO summary becomes Superseded with its original snapshot retained; HR must resubmit and CEO reconfirm before closing. Updated requests require approval again. Cancelled rows remain auditable and are excluded from payable totals.
- Four multi-year tests cover Bangkok cut-off across December/January, actual WorkDate year, supported future periods and invalid2101, leap-day/partial employment, real PDF generation from a2027 annual-reset fixture, prior2026 document/history preservation, captured2027 mail, and separately stored future-year tax plans requiring explicit reference-rule acknowledgement.
- Optional loopback UAT scenario now has27 checks including an own-request correction with new approval and an additional cancelled request. Mock Graph/Teams/email remains in-process and does not deliver anything.
- Existing workbook names, columns,12 API Functions,17 workspace panes, authentication/HR-officer boundary and production technical-panel visibility are preserved. No dependency was added. Supported calendar range2026–2100 does not remove the existing5MB workbook/12,000-row table capacity limits; no automatic archiving is supplied.
- No browser visual/device QA or Windows CMD execution is claimed for this release. No real tenant/environment/deployment/SharePoint data was changed by the assistant. Production write/CAS and the user's first actual OT approval remain to be verified on the live installation. Actual payslip email should stay disabled until financial data and payment evidence are reconciled.
- START_REAL_PILOT_TH.md is the current deployment guide. Historical QA sections and setup guides below document earlier stages and their earlier flags; the live-pilot guide supersedes their read-only/UAT prerequisites for the user-authorized actual-OT pilot.

# Hotfix0.24.1 — technical tools visibility

Production build Node22.23.4 passed. Targeted workspace/HR-officer/auto-load/UAT tests passed after this UI-policy change (see current verification log). New regression covers ordinary Junior/Senior/HR/CEO and misleading admin display name. Valid pinned HR officer receives technicalTools=true; others false. HTML defaults hidden, reset hides/collapses, and verified workspace open applies the policy. Prior0.24 full249-test baseline below remains unchanged business logic. No new browser/Windows/live-tenant verification is claimed.

# QA — release 0.24.0 (11 November 2026)

- Full production build and **249 tests passed, zero failed/skipped**, Node.js22.23.4. UAT client TypeScript checked separately with tsconfig.uat.json.
- Added six HR-officer tests: explicit opt-in + pinned tenant/user OID + exact HR role; no employee creation; no fallback for inactive/disabled/mismatch; signed HR-only routes without Payroll reads; permitted edits with actual actor audit/idempotency; no personal or financial access; forged/query overrides rejected; restricted presentation.
- Added three UAT tests: 25-step acceptance scenario through signed real routes, no external fetch and reset isolation; lab excluded from production HTML/API import graph; actual loopback HTTP server Host/session/origin/route restrictions and signed HR profile.
- Scenario covers Junior two-row batch, one rejected row, correct/unrelated Senior, Senior to CEO, HR review, summary confirmation, HR-officer notification, fictional salary/deductions/net24,300, version-checked Excel export, close, single-person payment, opening balances, immutable company PDF, own-history/IDOR, one captured PDF mail and retries not duplicating requests/payment/email. Outbound services are strictly in-process mocks, not delivery proof.
- UAT public server binds **127.0.0.1 only**, exact Host, per-run random session header, no CORS, strict self-only CSP; external fetch blocked; fictional workbooks exclusively in RAM, no input file paths, private local signing key never exported. Stops on Vercel rather than becoming an auth bypass. Production build keeps existing 12 API entry points/17 panes and no test-role picker.
- User Windows START_UAT.cmd is provided and statically reviewed; this environment is Linux, so no claim of Windows execution.
- Cloud-browser UI verification attempted but localhost was not reachable. Browser/device inspection of this release is **not verified**. Backend HTTP, bundle compilation, HTML structure and authorization/scenario tests passed; they do not substitute for visual QA.
- User already proved real Teams own-message receipt and harmless email receipt on11Nov2026. No rerun required. User must still deploy0.24, opt in HR_OFFICER_ENABLED and verify actual admin HR read-only view. No company Microsoft login, real SharePoint write, mail delivery or deployment was performed by the assistant in this change.
- Production flags remain instructions only: OT_WRITE_ENABLED=false, PAYSLIP_EMAIL_ENABLED=false, both diagnostic self-test flags=false. No existing Excel data/templates are overwritten. Real owner roles, financial/carry-in/bank reconciliation, isolated SharePoint CAS qualification and production authorization remain pending; year2027 and post-issue corrections remain outside this release.

---

# Validation 0.23.0

240 full tests pass on Node22.23.4 after the browser-found slip-status validation fix; targeted15 mail tests also pass on Node24.22.1. Production TypeScript/HTML build uses Node22. No dependencies added; 12 direct API Functions and 17 hidden workspace panes.

Mail coverage: atomic CompanySlip+queue, before-commit failure and response-loss replay; legacy explicit enqueue with source/ack checks; zero network under flags/read-only; missing/duplicate/changed recipient identity and inactive/disabled portal cancellation; opaque Graph token and exact fixed sender/owner/PDF MIME/hash/reference/Sent Items; acceptance separate from payment/immutable CompanySlip; no resend after accepted/unknown; max3 explicit retries on definite failure; concurrent CAS single POST; lost result save stays Sending; bounded AADSTS and OIDC failure redaction; corrupt ledger/illegal transitions fail closed; signed CEO gate before financial reads, strict query/origin/freeform-input rejection; own no-PDF email diagnostic with writes OFF and zero payroll reads/writes; self history private dynamic status and safe client status/error descriptions. The existing full OT/payroll/security suite remains passing.

Browser QA used shipping workspace/email/slips modules and signed local synthetic routes. CEO pending queue loaded automatically, per-person confirmation displayed owner/period/address, mocked one-message send moved to Microsoft-accepted with no resend button; legacy issued slip explicitly enqueued and accepted. Switching to HR cleared financial content/menu; own slip remained readable with the new accepted status. The browser caught the old AwaitingEmailSetup-only UI validation and it was fixed, covered by the new supported-status test, rebuilt and visibly rechecked. This was an in-memory transport mock, not actual Graph delivery, company login or tenant permissions. Local actor controls are outside the upload ZIP.

Exchange setup script was reviewed against current official Microsoft RBAC/cmdlet guidance and defaults to read-only preview. No PowerShell runtime is installed here, so it was NOT executed or tenant-tested. Role assignment/cache and inbox receipt require the user's setup and one harmless own-account message. No production environment, actual SharePoint workbook, permissions, deployment, Teams or email was changed by the assistant. Keep OT_WRITE_ENABLED=false and PAYSLIP_EMAIL_ENABLED=false throughout setup. The user's earlier screenshot verifies Teams test receipt and the user confirmed Teams self-test is now disabled.

---

## Earlier validation history

# Validation 0.22.2

225 full tests pass onNode22.23.4; targeted21 notification tests pass onNode24.22.1. Build generated withNode22. Correct Flow scope preserves the resource URI's trailing slash (`https://service.flow.microsoft.com//.default`) while validation still requires the exact audience with one trailing slash. No claim checks are relaxed.

Six added tests cover bounded numeric AADSTS only (never raw description/assertion/token/signature/trace/correlation), workload and network diagnostics before any webhook call, claim-specific fail-closed errors for audience/tenant/client/OID/expiry, malformed upstream success/error response privacy, signed own-test503 with only a safe error code and zero workbook writes, and client token-phase versus Flow-authorization-phase messages with raw/unknown input rejection. Existing21 notification cases include scopes, regional URLs, callbacks unchanged, recipients, atomic queue/replay/CAS, retry limits and self-test gating. Twelve Functions, same dependencies/schema.

No new browser check or actual tenant exchange/Flow/Teams delivery in this token-and-text patch. The user's actual Entra error is not yet known; successful mock tests do not establish production consent, service-principal or federation correctness. Existing own-test lets Putt check without business writes; preserve production flagfalse and do not broaden Flow/Graph access to resolve a generic message. Current technical reference supersedes the historical scope in earlier notes.

---

# Validation 0.22.1

219 full tests pass onNode22.23.4; targeted15 notification tests pass onNode24.22.1. Final build generated onNode22. Adds explicit regression for regional/default-environment Microsoft Power Platform webhook hosts (`.01`,`.d1`,`.00`) alongside existing single-label hosts, exact path/query preservation and host-injection/lookalike/malformed-label rejection. No authentication, business state, recipient selection, dependencies, workbook schema or Function-count change. No new browser pass or real tenant/message test for this URL-only fix; screenshot error is consistent with URL validation but actual secret URL remains unseen.

---

# Validation 0.22.0

218 tests pass with zero failures/skips on Node22.23.4 and24.22.1. The shipping build is generated with Node22; twelve direct API Functions and unchanged dependencies remain.

The fourteen notification tests verify one atomic business+intent save and actor/key replay, rollback on rejected CAS and recovery after lost business response; no private details or Payroll reads; explicit20-row grouping; dedicated Flow OAuth audience and minimal request schema; safe modern destination validation with no redirects/Graph-token forwarding; no outbound on disabled/read-only business mode; successful acceptance never resent; timeout/5xx/redirect as uncertain; selected4xx manual retry capped3; concurrent claims one external POST; result-save failure stays Sending; frozen recipient email/OID/role/access changes cancel; stale/partially stale source intent cancels; malformed audit evidence fails closed; manager result to owner; summary submission and return through transport to correct CEO/HR; explicit pending transfer to new approver and cancellation of old notice; signed role/query/Origin/body/registration checks; route commit+dispatch and replay; self-test current user only with zero workbook writes and OT_WRITE_ENABLED=false, test-disable gates and recipient injection denial.

Browser: signed synthetic in-memory backend, actual shipping notification/workspace modules. HR menu autoloads3 status examples (pending,accepted,unknown). Clicking pending, confirming and reading again produces accepted with no resend button. Switching to Junior immediately clears the queue DOM and company notification menu. Desktop screenshot inspected internally; none ships. Harness uses mocked token/Flow fetch only. No actual Microsoft login, SharePoint writes, Role/ACL/production env change, tenant token exchange or real Teams message was tested. Physical mobile remains untested in0.22. The final small queue-priority and label changes are covered by compilation/backend tests, not a second browser pass.

Limits: HTTP2xx is ingress acceptance, not delivery confirmation; Flow action failure is checked in Power Automate, not by a delivery callback. No automatic queue drainage beyond one immediate attempt per successful business mutation; HR/CEO sends remaining pending intents explicitly. No re-enqueue of pre0.22 records; missing or changed recipient does not retarget an old intent. Unknown/Sending cannot be force-retried. Diagnostic self-test is intentionally nonpersistent and not a cross-instance dedupe guarantee. Actual tenant Flow token/auth/payload and delivery still need one Putt self-test after installation. Email remains unimplemented. Production business writes remain false.

---

# Validation 0.21.0

204 tests passed, zero failed/skipped, on Node22.23.4 and24.22.1. Final shipping production build ran on Node22. No new dependency, schema, Function, permission or production write mode.

Six self-service tests cover identity-bound list/PDF and immutable YTD with byte-identical source workbooks; paid-but-unissued/unpaid/draft absence and generic404 for other or guessed IDs; Junior/HR/Senior own-only including empty-role Junior fallback while CEO sees both issued employees; multi-month issued history with later profile edits and damaged snapshot/payment rejection; unregistered/inactive/disabled/role-mismatched users denied before Payroll storage; signed GET/PDF caching, strict queries, POST405, no employee/scope/role selector, and continued403 for nonCEO on existing company financial routes. Existing 198 regressions pass.

Synthetic browser checks use shipping workspace/slip modules and signed in-memory backend: Junior auto-loads one own slip and downloads PDF; October shows empty with migration explanation; CEO sees two issued employees; changing toHR immediately empties old DOM, then loads only own slip without payroll menu. Screenshot inspected internally; no screenshot or synthetic workbook ships. Actual role-owner and production SharePoint checks remain deferred. No new physical-mobile test in0.21.

---

# Validation 0.20.0 — final combined package

198 tests pass, zero failed/skipped, on Node 22.23.4 and 24.22.1. The final compiled production build is from Node 22. Build guards retain twelve API Functions. No new runtime dependency or workbook schema. Logs are internal QA artifacts and do not ship.

Added coverage: bilingual Junior registration/unknown hire date, identity and private-field restrictions, one-OT-CAS overlay and lost-response replay, concurrent OT-versus-HR mutation, future/legacy exits and former-owner completion, pending/dependent head blockers, dated CEO rates, explicit multi-request transfers and Senior routing restrictions, offline-only proxy batch atomicity, signed endpoint gates and HR financial privacy, tax brackets/cent rounding/missing history/carry overlap/simulation versus plan versioning, own cycle/work filters and Thai 25th/26th/year boundary defaults. Fixed an existing integration gap where the HR review rejected ot15 batch IDs, and made offline owners resolvable without an Entra OID while preserving manager identity checks.

A fully synthetic integration test executes HR onboarding → CEO offline proxy → Senior approval → HR verification → HR summary → CEO summary confirmation → actual monthly salary entry → seven-person closed Payroll → offline employee payment → company PDF with manual YTD carry. Later registry edits leave the issued slip snapshot unchanged. No real roster or financial records are used.

Browser QA uses shipping client modules and signed in-memory fixtures only: HR create/preview/commit with unknown hire date; CEO mixed two-row offline proxy; explicit transfer of one row; old/new recipient inbox separation and count; CEO tax simulation/save; HR absence of proxy/financial controls; switching to Junior clears private DOM and menus; committed proxy response loss keeps the original key and one request after retry. At a 390px iframe the drawer closes after selection and the document has no horizontal overflow. This is not a physical-mobile test. Harness actor switches, fake accounts and fault injection do not ship.

Final package excludes workbook data, screenshots, internal helpers and browser harness. Production contains no role picker, QA attributes or authentication bypass. Actual Microsoft sign-in, SharePoint transactions, owner-specific rights, salary/carry and bank accuracy, email/Teams delivery, 2027, and production recovery require coordinated validation before opening writes. Production OT_WRITE_ENABLED remains false and no live company resources were changed during this work.

Earlier validation follows as release history; newer scope above supersedes old feature limitations.

---

# Validation 0.16.0

178tests pass on Node22.23.4 and24.22.1 with production builds. Seven Team scenarios cover department/named-assignee scope, no Payroll/private fields, status/hour/day reconciliation, backfill grouping and trends, historical transfers/former staff, HR/CEO versus Junior/grade-only denial, frozen routing with later named head changes, Thai26th boundary, and shared-route role/method/query gates before storage. A workspace policy case verifies matching Senior role/grade; the scheduler regression also exercises Team navigation/month/basis.

Browser QA with shipping client modules and signed memory-only backend fixtures: Senior cycle6.5h (4.5approved,1.5pending,0.5rejected), one allowance day, only named cross-department employee; Other filter1h/1person; actual work-November5h and October1.5h; HR company-cycle8.5h/9requests and no payroll menu; empty December; Junior/admin switch clears Team table/metrics/menus. No real Microsoft accounts, SharePoint writes, production write flag, permissions or company roster in harness/package. Read-only Team needs no write mode. Physical-mobile and real role owners are not validated.

The published package contains12API Functions, unchanged dependencies/schema and no QA toolbar. Historical validation follows.

# Validation 0.15.0

170tests pass on Node22.23.4 and24.22.1; final production bundle rebuilt on Node22 after copy/markup polish. New batch cases validate all-or-nothing writes, cross-midnight within-batch overlap, daily duplicates and committed overlap, twenty half-hour rows, oversized/forged entry rejection, shared group/independent manager decisions, per-row routing/self approval, stale CAS and stable replay after a committed provider timeout. The auto-load test verifies permitted view selection, busy serialization, newest-view coalescing, period change, reset and no completion loop. Existing regression coverage remains.

Synthetic browser QA: profile open populated own dashboard without pressing refresh; selecting request/list auto-read; read-only allowed adding a row but disabled submission; two mixed entries saved in one batch and list showed2; injected committed response loss locked editing and allowed same-key retry, with exactly3total rows afterward; invalid ten-minute row2 showed its index and retained both rows. Harness actor toggles, write mode and fixtures are QA-only and never ship. Writes occurred only in memory, not company SharePoint. No real Microsoft login or production write-flag changes.

Markup check: valid doctype, one real APP_SCRIPT replacement, all IDs unique in initial markup, one seed fieldset; clones remove IDs and use row-local controls. Function count12. Private register/real employee OIDs and QA tools are excluded from package. Physical-mobile and real CEO/HR use remain deferred.

Earlier validation history follows.

# Validation 0.14.0 — Prototype design integration

162existing tests pass on Node22.23.4 and24.22.1; build succeeds on both and final CSS/markup rebuild passes on Node22.23.4. Backend transactions and exports retain existing coverage. No tests were added merely to mirror reversible style rules. Markup integrity verifies all previous IDs retained once, ten business panes default-hidden and only one dashboard metric block.

Synthetic browser checks (shipping modules, signed backend, memory files only): Junior overview unknown until read, then1request/1.5OT hours/0pending/1verified; separate form/list presentation; disabled read-only submit. CEO Payroll displays incomplete net/gross and2/4salary completeness for the fixture; Management filter displays one row while full-round completeness remains2/4. HR gets no financial menu, and the prior payroll table/metric text clears. Unregistered admin shows an explanation and no business workspace.390px iframe review checks two-column cards, actual-role/logout topbar, drawer selection and automatic collapse. This is not physical-mobile QA. The original reference URL requires login; the attached image provides the visual reference.

The local QA actor toolbar and synthetic data stay outside the ZIP. No company Microsoft login, live SharePoint writes, role/ACL updates or notifications. TwelveAPI Functions, no workbook/schema/dependency changes. Existing live workbooks and OT_WRITE_ENABLED=false are retained. Tax Prediction, broad team dashboard and other deferred functions are not represented as live menus.

The following sections retain earlier validation history.

# Validation 0.13.0 — Role-based workspace

162tests pass on Node22.23.4 and24.22.1; production build succeeds on both. The six new workspace policy tests cover Junior, Senior, HR, CEO and mixed roles; grade-only non-escalation; absent/inactive/unverified profiles; identity/tenant/expiry validation; exact claim agreement; Junior-only empty-claim fallback.

Synthetic managed-browser checks use shipping workspace, OT, approver and financial modules plus signed API fixtures in memory. Observed: no business panes before profile; Junior has only own profile and OT; read-only submission disabled; Senior sees assigned inbox label; CEO can read fixture Payroll; switching to HR removes financial navigation and clears the old payroll table; unregistered admin has no workspace and clears prior HR data; a two-second fixture expiry hides the workspace and clears profile text. This harness is external to the release ZIP. It never authenticates actual company users, writes live SharePoint, or changes deployed roles. Responsive CSS is included; mobile-device QA was not performed.

Package checks:12API Functions, compiled version0.13.0, no private employee register/OIDs or QA harness, no .xlsx/.csv, no helper scripts, no node_modules. Real Excel files and production OT_WRITE_ENABLED=false remain the user's current files/settings. Actual CEO/HR login and financial preparation remain deferred.

The following sections retain earlier validation history.

# Validation 0.12.0 — HR approver management

156tests pass on Node22.23.4 and Node24.22.1, with production build on Node22.23.4. Twelve new scenario tests cover safe HR directory/no Payroll reads; preview without side effects; append-only Master/Payroll preservation and untouched OOXML; retained pending assignment plus new/backfilled routing; Thai future-date boundary; both request/head CAS race directions; response-loss idempotency; self/role/date/selector/input/source restrictions; ordered future history; legacy pending requests; current Entra/Active gates; corrupt multipart proofs; shared signed profile endpoint and HR Payroll denial. Existing144tests still pass; OT audit assertion now verifies the original business events while allowing added routing evidence.

Managed browser QA uses actual shipping approver and OT modules against synthetic in-memory files, with a QA-only external harness excluded from the ZIP. It verifies impact preview naming the old head for one pending item, literal script-like reason text, confirmation and retained employee selection, history/actor/time, disabled confirmation in read-only mode, Junior directory denial/roster clearing, disabled OT submit, and retry after a committed response loss producing exactly revision2 rather than3. No live login, app role/access edit, actual file mutation, payment, email or notification.

Real-preparation integration in memory:18profiles/requests,17manager decisions plus CEO policy self approval,18HR verifications,20Payroll employees with unknown actual hire dates and no fabricated new starters; HR directory20, assignment overlay reflected in own profile while Junior remains Junior. Source Excel files unchanged. Private roster/mapping/test harnesses are excluded from shipped code;12 API Functions remain.

Deployment/read-only preparation reported by user: real register installed, Putt Junior/actual assigned head read successfully, Junior Payroll denied, Putt access removed at site and then OT folder, current folder no longer visible, own web profile still readable after removal. This is evidence for that user's observed access path, not a claim of a complete tenant permission audit. Real Maelyn/HR login and financial inputs remain deferred; OT_WRITE_ENABLED staysfalse.

The following sections are historical validation notes.

# Validation0.11.0 — Employee register readiness

144 tests pass on Node22.23.4 and Node24.22.1; the final production build also passes on Node22.23.4. Nine new register cases cover offline identities without payroll exclusion, malformed enabled identities, disabled accounts, stale test CEO claims against Junior registration, absent elevated claims, unknown hire dates/base salary/no false starters, contradictory hire metadata, bilingual names/position separated from role, explicit international2200 vs legacy hourly-times-eight/blank rejection, and assigned-only cross-department approval. Previous135 financial/payment/YTD/auth/CAS tests still pass.

Prepared workbook integration uses memory copies: 21registered/20Active/18exact Member matches; 18profiles/requests; 17manager approvals plus one CEO policy self-decision; 18HR verifications. Payroll includes20Active with20missing salary inputs, zero false new starters and17positions. Source files unchanged; no live access or messages. All generated files imported through application parsers and table headers validated. Synthetic bilingual frozen PDF with long position rendered and visually reviewed. Code ZIP excludes real staff identities/data.

# Validation0.10.0 - YTD opening and company payslip

135 tests pass on Node22.23.4 and Node24.22.1; final production build on Node22.23.4. New coverage includes exact opening/zero/missing values, employee/actor/key binding, only AuditLog XML changes, existing financial and payment data unchanged, source conflicts and CAS race, before/after-commit response loss, malformed proof, overlap rejection, unpaid/earlier-period guards, November sum and December accumulation, year-zero reset helper, immutable issuance, legacy snapshots without Absence, signed CEO authorization before storage, and paid-only private PDF.

Managed-browser QA uses actual shipping YTD client/server against synthetic in-memory closed books. TEST002 already paid20150; opening100000/1000/5000 yields120150/1000/5000. Preview/confirm setup, preview/issue, locked fields and company PDF download all pass. No live account, real transfer, email or production file mutations.

PDF rendered with Poppler and visually inspected for Thai/English, company branding, three-column layout, monthly totals and annual YTD. Original prefixed workbook compatibility test confirms opening/issue changes only Payroll AuditLog sheet/table; uploaded originals remain unchanged. That older fixture has TEST002 net20000, not current live20150, because old OT upload covers a different test state.

Boundaries: current UI/API handles November/December2026; annual reset helper is tested but full2027 workbook/cycle integration is not delivered. Cross-year pay dates are blocked for review, not silently classified as tax-year results. Header/stamp from the source template; no handwritten-signature reproduction. Position may be blank in old snapshots. Issued PDF balances are immutable; corrections need a later controlled revision flow. Actual deployment and current live SharePoint verification await user upload.

# Deployment repair 0.9.1

Exactly12 deployable api/*.ts entries (previous0.9.0 mistakenly had13, exceeding direct-function Hobby limit). api/payslip.ts removed; PDF is GET /api/payments?period=...&lineId=..., list and POST confirmation share that entry point. Build fails locally when api entry count exceeds12 and explicitly names obsolete file removal.

122 tests pass on Node22.23.4 after repair. Signed API test exercises combined entry: HR denial before storage for list/PDF, GET list, POST confirmation, GET paid-only private PDF, invalid empty selector and POST PDF405. UI only changes request URL; prior rendered-PDF/browser behavior validation remains applicable. User must delete old api/payslip.ts in GitHub because upload does not remove old files. Actual deployment error logs are not yet supplied; observed source violates the documented plan limit, and deployment verification awaits user's next upload.

# Validation 0.9.0 - payment and payslip

122 tests pass on Node22.23.4 and Node24.22.1. Production TypeScript/browser bundle build passes on Node22.23.4.

New coverage: one-person payment/queue/audit in one Payroll save, immutable closed data, only permitted OOXML parts change, no Master/OT mutation, exact frozen net/employee acknowledgement, draft/future invalid date/formula reference/stale source rejection, actor/key binding, duplicate prevention, before/after-commit failure, CAS race, evidence tampering, paid-only PDF and CEO authorization before storage, Origin, no-store response.

Managed browser QA uses actual shipping payments client/server against synthetic in-memory closed books: reads unpaid rows, previews and confirms TEST00220150, sees one Paid while others remain Unpaid, downloads PDF, simulates lost response after commit and reads one Paid with no duplicate. No live account, real transfer or email.

Compatibility QA uses in-memory copies of original prefixed OOXML workbook templates and old uploaded Master/OT. It confirms one payment and a delivery intent by changing only Payments/PayslipDeliveries/AuditLog XML/table parts; original uploads are unchanged. Those older OT uploads contain only TEST001150 so the fixture Admin PDF is20000; this is not a claim about current live20150. Current live Nov totals50300 are from the user's screenshot.

PDF is rendered with Poppler and visually inspected: Thai/English readable, all figures/labels aligned, no clipped text or missing Thai glyphs, one employee only, no bank/national ID fields. PDF text extraction confirms expected net and reference. Email delivery is explicitly AwaitingEmailSetup with blank destination and no provider call.

Deployment to the user's private GitHub/Vercel and the current SharePoint files remains the user's next step. Existing CAS safeguards are empirical checks, not a guarantee of provider-wide ACID transactions. External direct workbook editors can bypass application workflows.

## Previous 0.8 evidence

# Payroll Close Pilot 0.8.0 — QA

## Automated checks

114 tests pass on Node22.23.4 and Node24.22.1. Final production build uses Node22.23.4 with TypeScript and bundled browser-script syntax validation.

14 new tests cover ordered OT freeze then Payroll commit; frozen Run/Lines/actor/time/OT-summary reference; no Payment creation; stable historical salary/private fields/movements/export after future source changes; complete-data and current-CEO-summary gates; every mutation path respecting frozen periods; future-effective salary changes; timeout after either commit; same-operation retry; safe cancellation and failed-unlock retry; cancellation racing a paused closer; changed-source recovery; actor/stale-context protection; checksum/line/source-reference corruption; untouched OOXML; CEO-only HTTP access and stable historical export versions. Prior100 OT/HR/summary/salary/draft/export/auth tests remain.

The store fixture uses independent ETags per workbook. Faults occur both before and after commits. In the cancellation race, Payroll cancellation commits before OT opens; the paused old closer then loses Payroll CAS and cannot create a Closed run.

Provider transport remains mocked. These checks do not establish a provider conditional-update contract or an ACID transaction across files.

## Browser QA

A local QA server uses shipping close/payroll functions and conditional in-memory synthetic workbooks, plus shipping client/payroll-close.ts and client/payroll.ts. It does not authenticate to Microsoft, call Graph or access user workbooks. QA files stay outside backend and are excluded from the ZIP.

Verified:
- Eligibility shows3synthetic employees, salary55000.00, reviewed OT300.00, net55300.00 and confirmed summaryrevision3.
- Typed2026-11 and preview identify the selected period/net and explicitly explain the OT freeze and absence of payment/slips.
- Close produces Closed; section6 reads the historical55300.00, disables every edit button and offers the closed export.
- Injected failure before Payroll commit leaves a recoverable frozen OT operation.
- Fresh status shows the original net again before resume; same-key resume completes Closed.
- A second injected failure followed by explicit cancel returns to Draft, retaining data.
- Reset clears financial output, typed acknowledgement and confirmation.

Local fixtures include a former employee with synthetic salary5000; this explains the55300.00 QA total and is separate from the user's50300.00 two-person live dataset.

## Original workbook integration

Used unchanged uploaded MasterData.xlsx/OT_Data_2026.xlsx from7November and the current Excel Starter Payroll workbook. All use the original prefixed OOXML form. The older OT upload has only the earlier150.00 request, not today's live300.00.

In memory: HR verified that old request, submitted a summary, CEO confirmed it; saved synthetic actual salaries TEST00130000.00/TEST00220000.00; closed November; re-read Closed and exported50150.00. XLSX cached total matched50150.00.

Only Cycles/AuditLog parts changed in OT during close. Only Runs/Lines/AuditLog parts changed in Payroll. Every other archive part remained byte-identical. Original uploaded files were compared unchanged; nothing was saved to SharePoint or disk as a financial workbook.

## User-confirmed live baseline

User verified December automatic base30000.00+20000.00=50000.00.
After HR verified both November requests, user saw salary50000.00+OT300.00=50300.00, no pending/missing items.
Latest0.7 screenshot: CEOConfirmed summaryrevision3, 2people/2records/3hours/300.00 with submit/confirmation timestamps.

No repeat OT, salary or summary setup is required. Live0.8 closure awaits user upload and manual check with Putt CEO: close November50300.00 then read section6 Closed at50300.00.

## Implementation limits / recovery contract

OT freeze is durable in Cycles plus AuditLog; it is not merely an instance-memory lock. A close commits the Payroll Run/Lines/full snapshot only after re-reading frozen OT and checking original Master/Payroll hashes and business-view hash. The OT freeze remains as the permanent non-Open cycle status after success.

Uncertain results are read back before further action. Same-actor recovery uses the original operation identity. Cancel writes a Payroll audit marker first, then opens OT, so old in-flight Payroll commits fail CAS. Complete Closed runs cannot be cancelled through that operation.

Manual edits to source files may bypass app gates; last-window cross-file manual changes are not covered by an ACID guarantee. Actual Microsoft concurrency behavior, backup/restore and operational access must still be qualified before production.

Frozen snapshots are schema8 gzip/base64 p08: in Runs.EmployeeMovementsSnapshot, with checksum and reconciled immutable Lines. Limits:250employees,262144uncompressed bytes,16000encoded characters. Historical data is CEO-only and includes salary/bank/identity fields required by existing reports. Compression is not encryption.

The pilot permits an explicit CEO close before the26–25 period cutoff, immediately stopping new requests for that period. It does not automatically move requests or reopen a successfully closed run. No payment, transfer, slip, notifications, automated tax or closed-run adjustment UI is implemented.


## 0.27.0 — CEO bank details at the end of Monthly Payroll

Build and all **280 tests** pass on Node 22.23.4 (0 fail/skip), including 10 added bank tests. UAT client TypeScript check also passes. No dependency or new API Function: still 12 functions.

Verified: CEO-only HTTP action denied to HR/Junior/Senior before reading the Payroll workbook; disabled write flag; strings preserve leading zeroes; normalization and input validation; append-only checksummed account revisions; idempotent retry after lost response; stale source/ETag protection; current account reused across months/years; temporary lock during incomplete Payroll close; no MasterData/OT/amount writes; untouched ZIP parts preserved; closed Payroll/Excel/PDF/mail attachment retain old account after later update. The complete 27-check synthetic flow passes inside the issued-PDF regression.

Standalone DOM interaction checks run with the real client module against strict in-process signed routes and fictional workbooks: 22-column table and inline bank fields, cancel confirmation, lost-response retry, retaining another employee's unsubmitted inputs after saving one person, next-month prefill, formula-name rejection, stale-account conflict and refresh, authoritative account display in read-only view, closed rows without bank editors, and clearing values on logout. These are simulated DOM checks; they are not signed-in production browser or real SharePoint/Teams/email verification.

The production HTML check now tests for embedded private fixture values rather than forbidding the legitimate field name bankAccount. No actual private bank data is embedded in public HTML.

No production deployment, company workbook write, role change, real email, or bank transfer performed by the assistant. 0.26 PowerPoint/PDF manuals predate the new columns; UPDATE_CEO_BANK_TH.md is the installation and usage supplement.


## 0.28.0 — parallel independent reads and fresh-ETag byte reuse

Production build, UAT TypeScript check and all **289 tests** pass on Node22.23.4: 0 fail/skip. Nine added read-performance tests cover actual mocked Graph request counts (repeat content downloads fall from two to one while both current metadata checks and credential exchange still run for each read), changed ETag/ID/size, ETag race rejection and eviction, immutable copies, POST bypass, expiry, transport isolation, revoked metadata permissions/workload preflight, safe presigned redirect handling, and concurrent MasterData/OT reads without loading Payroll or sharing parsed books.

Only GET workbook bytes are reused, at most30seconds and three fixed names/15MiB per warm fetcher. No API response, JWT, role decision, profile or mutable workbook is cached. Every hit still has current metadata checks before/after and each request still performs its normal workload exchange/authentication. All POST reads and live conditional-write checks remain fresh. Same Excel schema/files/12Functions and CEO bank entry from0.27. No real Production latency benchmark or actual SharePoint/Teams/email transaction performed by the assistant; warm instance reuse and network conditions affect the benefit.


## 0.34.0 — five-rate payroll-period policy
Fifteen new tests cover weekday clipping, half-hours, <=6h and6h01 daily boundaries, 24h/overnight, domestic and international daily rates, per-request handling without aggregation, overlap/all-or-nothing batches, old NOV preservation/editing, period-based backfills, missing/invalid rates, current/future schedules, atomic new hire, immutable request amounts, HR batch evidence, CEO summary, payroll and exact XLSX units/money. Existing future-period/cutoff tests now configure new policy rates and codes explicitly; the old4 schedule test verifies DEC does not silently reuse legacy rates.
Actual main.ts shell with signed synthetic routes covers HR auto-load, new5 and old4 controls, preview/commit, initial5 onboarding, DEC claim choices, clipped hour display and daily1day editing. HappyDOM numeric decimal step is normalized only in the harness; backend enforces exact cents/bounds. No native browser or Microsoft account/delivery test is claimed. UAT runtime accepts an optional synthetic clock; default NOV scenario remains unchanged.

Final Node22.23.0 production build and full364 tests passed with0fail/skip/cancel. New policy tests15 passed in that suite, including HR→CEO→Payroll→XLSX reconciliation of all5 categories. Test fixtures use fictional amounts and no live company files.

UAT-client TypeScript, actual main.ts HR reject/lost-reply/Teams mock/owner resubmit and project/team auto-load shells also passed. ZIP uses method0 and DOS metadata, validated by Python CRC, unzip -t, full extraction, and patch reconstruction against0.33.0. No Microsoft delivery, deployment or company data changes performed.


# Release 0.35.0 — structured current-state tables

Node22.23.0 production build, UAT-client typecheck, and377 full tests pass (zero fail/skip/cancel). Thirteen structured tests cover immutable original worksheet parts and logical rows, replay, HR edits and new hire+rates in one CAS, policy rate corrections and row-order independence, current project names and original snapshots, head routing, tamper/mixed-version guards, approvals/HR summaries, semantic MasterData guards allowing format-only saves, native XML namespace validity, and frozen closed payroll/payment/payslip preservation using synthetic fixtures. Signed synthetic main.ts HR/new-hire/five-rate/OT/privacy shell and HR-reject/lost-reply/Teams mock/resubmit shell pass with migrated fixtures.

Offline supplied-workbook reconciliation against exact0.33 retains all original OT rows and worksheet/table/shared-string bytes; role-bound view outputs retain existing values apart from new policy metadata. MasterData and Payroll source bytes remain unchanged. This validation does not assert that real closed payslips exist in those inputs. Offline CLI verified, existing output protected, all nine tables rendered, formula/error-cache/order/XML checks pass. Empty styled table shells were authored using Artifact Tool; native writer preserves original archive parts. No personal data, workbook or data-bearing screenshots enter the source ZIP. No deployment, live Microsoft write, or real Teams/email delivery performed.


# Release 0.36.0 — temporary Admin CEO

Node22.23.0 production build and UAT-client typecheck pass. All387 tests pass, including10 new meaningful tests for default-off exact-OID/tenant/sole-CEO gate, unmapped-only exception, disabled/mismatch refusal, signed company and financial routes, personal-feature denial, immediate revocation/HR return/normal CEO continuity, forged/foreign/body/query overrides, strict UI profile shape, full HR-summary→AdminCEO-confirm→payroll→freeze/close→payment→issued company PDF with actual actor audit, mock Graph PDF dispatch and gate rechecks, and revocation between OT freeze and Payroll commit. Production main.ts shell passes using signed synthetic routes, real payroll/company navigation and temporary real-data banner. No false employee or CEO impersonation. No Excel schema migration, live Microsoft delivery, production data writes, Entra change or deployment performed.


# Hotfix 0.36.1 — Tax first-plan rendering

Reproduced the screenshot with production main.ts and signed synthetic Admin CEO routes: GET succeeds, options populate, then select() reads index0 of undefined when the no-plan expression yields boolean false. Fixed explicit null fallback and safe optional array access; no server tax formulas or transaction logic changed. Four compiled-UI selection tests cover first unsaved plan, existing plan restoration, unsaved later-year acknowledgement/defaults, and switching from a saved employee to an unsaved employee without leaking their values. Node22.23.0 build, UAT-client typecheck and391 tests pass. Main.ts HappyDOM shell passes for temporary Admin CEO and registered CEO, actual simulate/preview/commit/reload and employee/year switching. Only explicit tax-plan save changes the mock AuditLog; opening/simulation never writes and salary/input/adjustments/runs/lines/payments remain unchanged. Provided original company files remain byte-identical. No Excel/env/permission/schema migration, deployment, real Microsoft write or delivery performed.


# Release 0.37.0 — bulk payment confirmation and reviewed email sending

Node22.23.0 production build, UAT-client typecheck and404 tests pass (zero failure/skip/cancel). Thirteen new tests cover selected payment preview, exact totals and one-CAS payment+delivery+proof commit, all-or-nothing failure, stale/duplicate/invalid/over-limit membership, same-operation replay after lost reply, concurrent winner and CEO/write gates. Email tests verify no-send preview, separate owner-only PDFs, old issued-but-unqueued slips, immutable recipient/document review, no accepted/ambiguous resend, explicit refreshed failed retries, flags, concurrent one-POST, and lost result-save. Signed route tests cover the existing endpoint selectors without new Functions. Production main.ts HappyDOM checks exercise AdminCEO, four-person atomic confirmation and two separate mock mails; additional shells stop/resume and lose the first response, then refresh and explicitly send only the remaining recipient. Existing closed snapshots, salary, OT, company-slip proof and supplied workbook bytes stay unchanged by QA. No deployment, live Microsoft call, real transfer or email delivery performed. Browser must stay open for the sequential batch; no durable job/background worker or external exactly-once promise is introduced.
