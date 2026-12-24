# รุ่นปัจจุบัน 0.40.0 — จัดการ Junior/Senior/HR ผ่านเว็บ และ OT ช่วงเช้ามืด

อ่าน **UPDATE_WEB_ROLES_EARLY_OT_TH.md** ก่อนอัปเดต ใช้ UPDATE_FROM_0.39 กับเว็บ0.39.0 อัปโหลดเนื้อหาภายในทั้งหมดแล้ว Commit ครั้งเดียว ไม่ต้องแทน Excel หรือเพิ่ม schema/Environment/Graph permission

HR/CEO เปลี่ยน Junior↔Senior ของผู้อื่นได้ CEO เท่านั้นแต่งตั้ง/ถอน HR รวมถึงเปิด/ปิดบัญชีเจ้าหน้าที่ HR เดิม บทบาท CEO คงตรวจ Entra คำขอค้างและลูกทีมต้องย้ายก่อนถอน Senior สิทธิ์ใหม่ตรวจจากประวัติบทบาทใน OT ทุก API คงบัญชี/EmployeeId/ประวัติเดิม

OT_WEEKDAY คิดช่วง00:00–08:00และ19:30–24:00 ตามประเภทวันธรรมดาที่ผู้กรอกเลือก ไม่เพิ่มช่องหรือข้อความเวลาในฟอร์ม คงครึ่งชั่วโมงและการตรวจเวลาซ้อน ยอดคำขอเดิม/Payroll/สลิปที่ตรึงไว้ไม่คำนวณใหม่จากการอ่าน

# ประวัติรุ่น 0.39.0 — ขั้นตอนและคำอธิบายสำหรับผู้ใช้ทุกบทบาท

อ่าน **UPDATE_EASY_WORKSPACE_TH.md** สำหรับวิธีอัปเดตจาก0.38และวิธีเริ่มใช้งานใหม่ หน้าแรกมีทางลัดตามบทบาท ทุกหน้าบอกวัตถุประสงค์ สิ่งที่ต้องเตรียม และขั้นต่อไป ภาษีแบ่ง5ขั้นและแยกยอดทั้งปีจากยอดหักรอบนี้ ปุ่มรวมจ่าย/ออก/ส่งสลิปอยู่ด้านบน

เปลี่ยนเฉพาะการนำเสนอและการนำทาง ไม่ต้องเปลี่ยนExcel/Environment/Graph/Flow คงสูตร สิทธิ์ และประวัติเดิม การเปิดหน้าหรือเปลี่ยนขั้นไม่ยืนยันบันทึกหรือส่งอีเมล รุ่นเก่าด้านล่างเป็นประวัติ ให้ใช้คำแนะนำล่าสุดนี้เป็นจุดเริ่มต้น

# รุ่น 0.38.0 — ยืนยันจ่าย ออกและส่งสลิป + ภาษี/ประกันสังคมอัตโนมัติ

อ่าน UPDATE_PAY_SEND_AUTO_DEDUCTIONS_TH.md ก่อนใช้งานจริง ไม่ต้องเปลี่ยนExcel คงประวัติรอบปิดเดิม ตั้งสถานะประกันสังคมปัจจุบันและแผนภาษีที่ตรวจแล้วก่อนใช้ยอดหักอัตโนมัติ

# ประวัติรุ่น 0.37.0 — ยืนยันจ่ายและส่งสลิปหลายคน

อ่าน **UPDATE_BULK_PAYMENTS_EMAIL_TH.md** เว็บ0.36.1ใช้อัปโหลดเนื้อหาภายในUPDATE_FROM_0.36.1ทั้งหมด รอVercelReadyแล้วตรวจ0.37.0 ไม่ต้องเปลี่ยนExcel/env/permissions/Flow

CEOเลือกยืนยันจ่ายหลายคนสูงสุด50 ตรวจชื่อ/จำนวน/ยอดรวม/วัน/อ้างอิงและพิมพ์รอบก่อนบันทึกพร้อมกันในPayrollCASเดียว เฉพาะคนยังไม่จ่ายยอด>0 หลังออกCompanySlipตามเดิม เลือกส่งอีเมลหลายคน ตรวจชื่อ/ผู้รับแล้วยืนยันครั้งเดียว ทยอยส่งคนละฉบับและแสดงผลรายคน ข้ามAccepted/Unknown/Sending/Cancelled ผู้รับ/เอกสารเปลี่ยนไม่ส่งต่อ ใช้คิวและproofเดิม

เปิดหน้าไว้ระหว่างส่ง มีปุ่มหยุดหลังฉบับปัจจุบัน ปิดหน้าแล้วค่อยรีเฟรช/เลือกคิวที่ยังไม่ส่งต่อได้ ไม่มีbackgroundworker/timer ไม่ส่งซ้ำรายการกำกวม คงการส่งจริงตามOT_WRITE_ENABLED/PAYSLIP_EMAIL_ENABLED ข้อมูลจริงและเมนูรายคน/สิทธิ์AdminCEOตามเดิม ไม่โอนเงินหรือออกสลิปทั้งชุดอัตโนมัติ

# ประวัติรุ่น 0.36.1 — แก้ Tax Prediction เปิดครั้งแรก

อ่าน **UPDATE_TAX_FIRST_PLAN_TH.md** เว็บ0.36ใช้อัปโหลดเนื้อหาภายในUPDATE_FROM_0.36ทั้งหมดทับGitHubเดิม รอVercelReadyแล้วตรวจ0.36.1 ไม่เปลี่ยนExcel/Environment/Entra/Flow

แก้สถานะไม่มีแผนภาษีให้เปิดฟอร์มได้ ไม่อ่านextraCentsจากค่าfalse สลับพนักงาน/ปีที่ไม่มีแผนได้โดยไม่ค้างค่าคนก่อน ไม่เปลี่ยนสูตรหรือกฎภาษี ยอดจริง Payroll/จ่าย/สลิป และสิทธิ์AdminCEOชั่วคราวยังตามเดิม

# ประวัติรุ่น 0.36.0 — Admin ใช้ CEO ชั่วคราว

อ่าน **UPDATE_ADMIN_CEO_TEST_TH.md** เว็บ0.35ใช้อัปโหลดเนื้อหาภายในUPDATE_FROM_0.35ทั้งชุด ไม่ต้องเปลี่ยนExcel เปิดADMIN_CEO_TEST_ENABLED=trueและกำหนดCEOเพียงRoleเดียวให้AdminเดิมในEntra แล้วRedeploy/Loginใหม่ เมื่อเสร็จปิดflagและคืนHRเพียงRoleเดียวโดยคงHR_OFFICER_ENABLED=true ไม่ต้องย้อนโค้ดหรือข้อมูล

จำกัดด้วยtenant+userOIDเดิม+signedCEO role+serverflag ค่าเริ่มต้นปิด ไม่สร้างพนักงานปลอม ไม่ผูกEmployeeIdCEOจริง รองรับสรุปบริษัท/Payroll/จ่าย/สลิปบริษัท ไม่มีOTหรือสลิปส่วนตัวและไม่รับช่วงคำขอที่มอบหมายคนเดิม การทำรายการใช้ข้อมูลจริง ปิดflagไม่ย้อนสิ่งที่บันทึกไปแล้ว ข้อจำกัดการบันทึก/ส่งข้อความเดิมยังมีผล

# ประวัติรุ่น 0.35.0 — ตารางข้อมูลปัจจุบันและเรท OT ใหม่ 5 ช่อง

อ่าน **UPDATE_STRUCTURED_DATA_TH.md** ก่อนติดตั้ง อัปเดตจากเว็บ0.33ได้โดยตรง ใช้เนื้อหาภายใน **UPDATE_FROM_0.33** ทั้งชุด พร้อมแทนที่ **OT_Data_2026.xlsx ที่ย้ายแล้ว** เป็นคู่กัน ข้อมูลใหม่ที่เกิดหลังส่งสำเนาให้ผู้ช่วยต้องใช้ไฟล์ล่าสุดทำ MIGRATE_DATA.cmd ก่อน ห้ามทับข้อมูลจริงด้วย snapshot เก่า

เพิ่ม9ตารางปัจจุบันในไฟล์OTเดิม ทะเบียน/ข้อมูลส่วนตัว/ช่วงการทำงาน/เรท/โครงการ/งานของคำขอ/หัวหน้า/เส้นทางคำขอ/DataSchema บันทึกตารางและAuditLogพร้อมกันในCASเดียว ไม่ลบประวัติ ไม่เปลี่ยนMasterDataตั้งต้นหรือPayroll และไม่คำนวณNOVใหม่ การแก้ปกติทำผ่านเว็บ ระบบตรวจ hashของตาราง/ประวัติและเนื้อหาMasterDataตั้งต้น ไม่รองรับการแก้ตารางExcelทีละช่องเอง

รวมกฎ0.34ตั้งแต่รอบจ่ายธันวาคม2026 HR/CEOต้องกรอกเรทจริง5ช่อง effective2026-12-01ก่อนรับคำขอDEC ไม่มีการเดาหรือย้าย4เรทเป็น5เรทอัตโนมัติ สิทธิ์เงินเดือน/PayrollยังเฉพาะCEO ไม่มีการDeployหรือเขียน Microsoft จริงจากชุดนี้

# ประวัติรุ่น 0.34.0 — เรท OT ใหม่ 5 ช่อง ตั้งแต่รอบธันวาคม2026

อ่าน **UPDATE_FIVE_OT_RATES_TH.md** เว็บ0.33.0ให้อัปโหลดเนื้อหาภายใน **UPDATE_FROM_0.33** ทั้งชุดทับroot GitHubเดิม เว็บเก่าเลือกpatchตรงรุ่นเพียงชุดเดียว รอVercelReadyแล้วเข้าใหม่ตรวจ0.34.0

HR/CEOต้องตั้งเรทจริงครบ5ช่องในข้อมูลพนักงาน เลือกเพิ่มเรทใหม่ตามรอบจ่ายและวันที่2026-12-01ก่อนรับคำขอDEC ไม่มีการเดา/ย้าย4เรทเดิมให้เอง วันธรรมดาคิดตั้งแต่19:30 วันหยุด≤6ชม.รายชั่วโมง(ครึ่งชั่วโมง) >6ชม.รายวัน1วันต่อรายการ นอกสถานที่ใช้เรทเดียวทุกวัน ต่างประเทศรายวัน ไม่รวมหลายรายการอัตโนมัติ

ไม่ต้องแก้schemaExcel/environment/Entra/Flow คำขอและสรุปNOV/Payrollปิด/สลิปเดิมคงเดิม แก้เรทไม่เปลี่ยนยอดคำขอที่บันทึกแล้ว Payroll/ฐานเงินเดือนยังเฉพาะCEO แพ็กเกจนี้ยังไม่ได้Deployหรือเขียนข้อมูลบริษัทจริง

# ประวัติรุ่น 0.33.0 — HR ดู/ตั้ง/แก้เรท OT

อ่าน **UPDATE_HR_OT_RATES_TH.md** เว็บเดิม0.32.1ใช้เนื้อหาภายใน **UPDATE_FROM_0.32.1** ทั้งหมดทับ GitHub เดิม รอ Vercel Ready ตรวจ0.33.0 ไม่ต้องเปลี่ยน Excel/Environment/Entra/Flow สำหรับฟีเจอร์นี้

HR เห็นเรทปัจจุบัน4ประเภทในทะเบียนและช่วงเรททั้งหมดเมื่อเลือกพนักงาน เลือก “ดู / จัดการเรท OT” เพื่อแก้ช่วงเดิมหรือเพิ่มช่วงใหม่ เพิ่มพนักงานมีตัวเลือกกำหนดเรทพร้อมกัน บันทึกประวัติเดิม–ใหม่ ไม่คำนวณยอดคำขอที่บันทึกแล้วหรือรอบ Payroll ที่ปิดแล้วใหม่ ฐานเงินเดือน/PayrollยังเฉพาะCEO

คงวิธีเก็บประวัติใน OT_Data_2026.xlsx ไฟล์เดิมที่รองรับหลายปี ไม่เขียนทับ MasterData.xlsx ต้นฉบับ ไม่กรอกพนักงานหรือ OT ซ้ำ

# ประวัติรุ่น 0.32.1 — HR แก้รหัสพนักงาน

อ่าน **UPDATE_EMPLOYEE_CODE_TH.md** เว็บเดิม0.32.0ใช้เนื้อหา **UPDATE_FROM_0.32**; เว็บ0.31.3ใช้ **UPDATE_FROM_0.31.3** ซึ่งรวม HR Reject ไว้แล้ว อัปโหลดทั้งชุดเดียวทับ GitHub เดิม รอ Vercel Ready ตรวจ0.32.1

HR → ข้อมูลพนักงาน → เลือกพนักงาน → แก้ข้อมูลพนักงาน → รหัสพนักงาน → ระบุเหตุผล → ตรวจรหัสเดิม/ใหม่ → ยืนยัน ไม่ต้องเปลี่ยน Excel/Entra/Flow/Environment สำหรับฟีเจอร์นี้

บันทึกประวัติในไฟล์ OT ตามระบบทะเบียนเดิม ไม่เขียนทับรหัสใน MasterData.xlsx ต้นฉบับ ไม่เปลี่ยนเลขสัญญาหรือเอกสารรอบปิด หากรหัสอยู่ในสรุป OT ที่ส่ง CEO แล้ว ให้ HR ส่งสรุปใหม่ก่อน CEO ยืนยัน

# ประวัติรุ่น 0.32.0 — HR ส่งกลับแก้ไข พร้อมเหตุผลและ Teams

อ่าน **UPDATE_HR_REJECT_TH.md** สำหรับวิธีใช้และติดตั้ง เว็บเดิม **0.31.3** ใช้ **เนื้อหาภายใน UPDATE_FROM_0.31.3 ทั้งหมด** ทับ GitHub เดิม รอ Vercel Ready ตรวจเลขรุ่น 0.32.0 ไม่ต้องแก้ Excel/Entra/Flow/Environment สำหรับฟีเจอร์นี้

HR ส่งกลับเฉพาะรายการหัวหน้าอนุมัติแล้วในรอบ Payroll ที่เปิดอยู่ พนักงานแก้คำขอเดิมและส่งอนุมัติใหม่ ประวัติและรอบเดิมยังอยู่ รายการ HR ตรวจแล้ว/จ่ายแล้วและรอบปิดใช้ฟีเจอร์นี้ไม่ได้

# ประวัติรุ่น0.31.3 — ใช้คำว่า นอกสถานที่

> เปลี่ยนคำแสดง “ต่างจังหวัด” เป็น “นอกสถานที่” สำหรับวันธรรมดาและวันหยุดในหน้าจอและหัวรายงาน Excel สูตร เรท และข้อมูลเดิมคงเดิม อ่าน **UPDATE_OFFSITE_LABEL_TH.md** เว็บ0.31.2ใช้ UPDATE_FROM_0.31.2

# รุ่นก่อนหน้า0.31.2 — ภาพรวมทีมโหลดตามงานอัตโนมัติ

> แก้อาการเปลี่ยนตัวกรองแล้วหน้าว่างจนต้องกดรีเฟรช อ่าน **HOTFIX_TEAM_AUTOLOAD_TH.md** เว็บเดิม0.31.1ใช้เนื้อหา UPDATE_FROM_0.31.1 ไม่ต้องแก้Excelหรือส่งOTซ้ำ

# รุ่นก่อนหน้า 0.31.1 — แก้หน้า งาน / โครงการ ไม่แสดงฟอร์ม

> แก้ปุ่มโหลดที่ไม่เปิดหลังตรวจพื้นที่ HR/CEO ทำให้เข้าเมนูแล้วเห็นหน้าว่าง อ่าน **HOTFIX_PROJECT_LOAD_TH.md** เว็บเดิม0.31.0ใช้เนื้อหา UPDATE_FROM_0.31 ไม่ต้องแก้ Excel หรือส่ง OT ซ้ำ

# รุ่นก่อนหน้า 0.31.0 — งาน / โครงการ และภาพรวม OT ตามงาน

> HR/CEO เพิ่มงานและจัดหมวดคำขอเก่า พนักงานเลือกงานตอนกรอก Senior ดูภาพรวมตามงานแบบรายเดือนหรือทั้งหมดตามสิทธิ์ทีมเดิม อ่าน **UPDATE_PROJECT_WORKLOAD_TH.md** ก่อนติดตั้ง ใช้ Excel เดิม ไม่เพิ่มคอลัมน์/ชีต และไม่กรอก OT เดิมซ้ำ

# รุ่นก่อนหน้า 0.30.0 — เลือกอนุมัติ OT หลายรายการ

> รุ่น **0.30.0**: Senior/CEO เลือกอนุมัติคำขอที่อยู่ในสิทธิ์ได้ครั้งละ1–50รายการ รวมตัดรอบวันที่25เวลา12:00น. การจำบัญชี CEO และประสิทธิภาพเดิม อ่าน `UPDATE_MANAGER_APPROVAL_TH.md` ก่อนติดตั้ง

ใช้ชุดนี้แทนรุ่น0.25ได้เลย รวมการแก้/ยกเลิก OT, หลายปี และเจ้าหน้าที่ HR เดิมทั้งหมด เพิ่มระบบค้นหาและผูกบัญชี Microsoft ให้ HR โดยไม่กรอก Object ID อ่าน **SETUP_EMAIL_ONBOARDING_TH.md** สำหรับการตั้งค่าผู้ดูแลครั้งเดียว และ **START_REAL_PILOT_TH.md** สำหรับการใช้ฐานข้อมูลจริง ไม่มีการล้างหรือย้ายข้อมูล ไม่ต้องกรอก OT เดิมซ้ำ

# Release0.25.0 — audited OT corrections and multi-year live pilot

Read START_REAL_PILOT_TH.md. Keep the existing three private company workbooks; no schema/seed replacement, no annual wipe, no production role picker. Legacy filenames remain storage identifiers for all supported periods2026–2100. Owner-only preview/commit edit/cancel in open periods stores before/after history, increments versions, requires manager/HR reapproval and supersedes summaries. Closed/paid/issued financial history stays locked. Tax plans are partitioned by year; future-year reference-rule simulation is explicitly acknowledged and not annual legal validation. Existing bounded Excel capacity still applies.

This package is for the user's actual-record pilot, with backup and one real submission/approval/HR check before wider use. The separate local lab remains optional. No assistant production deployment, company write or actual message is claimed.

---

# Release0.24.1 — Admin-only technical panel

Supersedes0.24.0; skip the older upload. The diagnostics panel is hidden by default and shown only for the verified pinned HR-officer workspace. Ordinary employees of every role (including CEO) do not see it; logout/expiry/account reset hide and collapse it. Existing API authorization and own-account diagnostic restrictions remain unchanged. HR/UAT setup is in SETUP_HR_UAT_TH.md.

# รุ่น 0.24.0 — HR officer and local acceptance lab

Latest setup: [SETUP_HR_UAT_TH.md](SETUP_HR_UAT_TH.md). Teams and own-account email diagnostics have passed in the real tenant according to user evidence. Do not repeat provisioning. New HR officer access is disabled until HR_OFFICER_ENABLED=true and still requires the pinned company admin user OID plus signed HR app role. It does not grant payroll/self-employee access.

Local UAT: npm run uat, or START_UAT.cmd on Windows with Node.js22. Uses fictional in-memory workbooks, ephemeral local signing keys and in-process transport mocks. Binds only 127.0.0.1, requires a per-run session, blocks external network and never ships a role picker in production public HTML. npm run uat:check runs the same acceptance scenario without the browser. No actual money transfer, real mail delivery, Microsoft login or SharePoint mutation is performed by the lab. Production remains read-only pending real owner and financial reconciliation.

---

# Payslip email 0.23.0

Graph sendMail from the fixed admin mailbox, authorized through a single-mailbox Exchange Application RBAC grant. Read SETUP_EMAIL_TH.md before configuring permissions. No tenant-wide Graph Mail.Send grant, client secret, mail-read permission, new Flow or API Function is added.

New issued CompanySlip + frozen-owner Mail23 intent commit atomically in Payroll AuditLog. An authenticated CEO may send pending entries or explicitly enqueue a previously issued slip. Existing payment proof and immutable CompanySlip/YTD are untouched. There is no historical bulk enqueue or background automatic resend. A durable Sending claim precedes the one Graph POST; 202 means submitted, not delivered. Uncertain results block resend; selected definite rejections allow at most three explicit attempts. Current recipient identity, contact uniqueness and active portal access are rechecked; changed recipients cancel rather than retarget.

PAYSLIP_EMAIL_ENABLED and OT_WRITE_ENABLED both gate actual PDF sending and default off. EMAIL_SELF_TEST_ENABLED separately permits one explicitly requested, fixed-content, no-attachment email to the signed employee with zero financial workbook reads/writes. Keep business writes OFF during setup. A technical admin is not a business CEO. Teams setup succeeded per the user's received-message screenshot; leave Teams self-test OFF and retain their existing monthly25 reminder.

Setup PowerShell is provided for local review then optional -Apply. This environment has no PowerShell runtime; it has not been executed against Exchange. No real tenant permission, environment, workbook, deployment or email was changed by the assistant. Static source and synthetic tests are not proof of company-mail delivery.

---

## Earlier release notes (historical)

# Hotfix 0.22.2 — Flow OAuth resource slash and safe diagnostics

The user now reaches token acquisition and sees the old generic notification_token_failed message. That message also swallowed workload assertion, network and claim-validation errors, so it was not evidence of an incorrect Flow Allowed users setting.

Correct the v2 token scope to `https://service.flow.microsoft.com//.default`: resource identifier `https://service.flow.microsoft.com/` plus `/.default`. Exact Flow audience/tenant/client/principal/expiry checks remain fail-closed, Graph tokens are still refused, no retry to an alternative audience or anonymous mode is added. No changes to app roles, permissions, federation, Flow or environment variables are performed.

Token failures now return only sanitized constants or a bounded numeric AADSTS code from error_codes. Raw error_description, token/assertion, response bodies, trace/correlation IDs and callback URL never enter API errors or UI. Workload preflight, network, HTTP denial, malformed token, wrong audience/tenant/client/principal/expiry are distinguishable. Shared client messages explain token-acquisition failures separately from a Flow HTTP401/403 rejection after a token is acquired. The latter directs the user to the service-principal Allowed users; token acquisition does not. Actual tenant denial code is still unknown until the user runs the installed self-test; this release is not a claim that consent or tenant configuration has been verified.

225 full tests pass onNode22.23.4; targeted21 notification tests pass onNode24.22.1. Final build usesNode22. Six new tests cover safe AADSTS extraction/body redaction, identity/network separation, strict token claims, malformed responses, signed own-test error privacy/zero writes, and shared error/result descriptions. Existing regional URL and durable outbox regression coverage remains. No new browser pass for this token/text-only hotfix. No actual Microsoft token exchange, company login, SharePoint write or Teams message performed. Keep OT_WRITE_ENABLED=false and the existing three Teams variables; install and Redeploy once, then run one Putt self-test. Email remains pending.

References: https://learn.microsoft.com/en-us/entra/identity-platform/scopes-oidc#trailing-slash-and-default and https://learn.microsoft.com/en-us/power-automate/oauth-authentication#choose-the-claims-for-your-http-request . Current scope above supersedes historical single-slash references below.

---

# Hotfix 0.22.1 — Microsoft regional Flow hostnames

Fixes a backend allowlist bug in0.22.0: valid default-environment callback hosts may include a two-character regional shard such as `.01` or `.d1` before `.environment.api.powerplatform.com`. The previous single-label pattern rejected these before token exchange. The screenshot shows configuration validation failed; the user's actual secret URL has not been inspected, so other missing/miscopied URL causes remain possible.

Accept a single valid DNS environment label with an optional two-character alphanumeric regional label. Keep the exact Microsoft suffix, HTTPS, strict callback path, no credentials/fragment/nonstandard port and no redirects. The original path/query including its signature stays intact. No Flow recreation, URL editing, permission expansion or production write flag is needed. Install this source update, retain server env values and Redeploy; then perform the existing own-account self-test.

Validation:219 tests pass on Node22.23.4, production build onNode22. Targeted15 notification tests also pass onNode24.22.1. The new test exercises four valid callback variants through mocked OAuth/Flow transport, verifies path/query unchanged, and rejects lookalike suffixes, arbitrary extra labels, malformed DNS labels and local addresses. No live message/tenant exchange/SharePoint write performed. UI unchanged apart from version text. Earlier notes follow.

---

# MS OT API 0.22.0 — Teams event notifications

See START_HERE_TH.md for one-upload installation and exact Vercel/Flow settings. Keeps the existing application, Excel files, twelve Functions and dependencies. Production remains read-only; the code is prepared, not deployed here. User reports the separate scheduled 25th reminder is working.

Adds private Teams notifications for new OT, manager approval/rejection, explicit reassignment, HR summary submission, and CEO summary confirmation/return. Intents are committed atomically with the business OT save as versioned n22 audit entries, without a schema change. Stable operation/recipient/period IDs prevent duplicate enqueue on replay. Batch entries coalesce per recipient/period. One pending intent is attempted after each triggering mutation; remaining intents require explicit HR/CEO dispatch in the new queue view (no background worker/cron/polling). GET never sends. Queue lists up to100 with pending/retryable entries prioritized, then recent history. Missing-role recipients remain blocked visibly.

Transport uses the existing Vercel workload federation to acquire a separate Flow-audience token, never the Graph token. A strict modern public Power Platform URL allowlist, no redirects, short timeouts, a server-owned payload and fixed registry-bound recipient prevent arbitrary dispatch destinations/input. Snapshot email/OID/role must still match an Active portal user immediately before claiming. Obsolete requests/summaries cancel; partially stale grouped intents cancel as a whole. No salary, banking, ID numbers, reasons or free-text comments enter notification payloads.

A durable conditional claim precedes one HTTP call. Accepted means HTTP2xx / Flow ingress only, not Teams delivery. Uncertain network,5xx/3xx or result-save outcomes cannot be retried from the queue; a lost result-write remains Sending. Definite selected4xx can be manually retried up to3 claims. CAS races have one sender. External Flow/Teams exactly-once delivery is not promised. Configure the Flow Teams action Retry policy None and inspect its Run history. Notifications never roll back a committed business transaction.

New selectors in the existing /api/profile entry point: view=notifications (registered HR/CEO only) and view=notification-test (registered current employee only). Both retain signed identity, Origin, body, method and query guards. Explicit self-test requires TEAMS_SELF_TEST_ENABLED=true and TEAMS_NOTIFICATIONS_ENABLED=true, sends one fixed setup message to the caller's own company email, and performs zero workbook writes even with OT_WRITE_ENABLED=false. This diagnostic has no durable outbox, never retries automatically and is disabled by default. Turn the test flag off after verifying. Unregistered technical admin has no business-role bypass.

Runtime settings: server-only TEAMS_WEBHOOK_URL, TEAMS_NOTIFICATIONS_ENABLED, TEAMS_SELF_TEST_ENABLED, existing OT_WRITE_ENABLED. Defaults keep outbound messaging disabled; self-test is an intentional setup exception to business write gating. Do not put URL/tokens in client config, logs, Git, or chat. Trigger must authorize the API Enterprise-application service-principal Object ID, not the admin user or App-registration object. Production tenant authentication, URL/body compatibility and real message delivery still require the single user-run self-test.

Validation:218 tests pass on Node22.23.4 and24.22.1, final shipping build on Node22. Fourteen new tests cover atomic queue/replay/lost responses, batch20, transport scope/destination/recipient/privacy, exact same-key recovery, concurrent claims,4xx retry limits, unknown-result suppression, stale sources/identity, real signed route guards, summary-to-CEO/return-to-HR and reassignment, self-test with business writes off. Browser QA uses shipping queue/workspace modules and signed synthetic in-memory backend only: auto-loaded HR statuses, manual pending send to mocked Flow, accepted/unknown separation, Junior switch clears queue DOM and company menu. No company login, SharePoint mutation, production flag/role change or actual message was performed. No new physical-mobile check.

Email payslips remain AwaitingEmailSetup; payment notifications,2027 routing/data, corrections and actual role-owner UAT are not completed by this release. Keep all current workbook data. Earlier release notes below are history; new behavior above supersedes old messaging limitations.

---

# 0.21.0 — Issued payslip history

Current release, superseding the historical sections below. All registered Active portal users get the Payslips menu. Junior, Senior and HR see only their own issued company slips; CEO sees all issued company slips. Senior does not get team salary access and HR does not get company payroll. The existing CEO payment, payroll and YTD mutation gates remain intact.

GET /api/payments?view=slips&year=2026 lists issued snapshots. Adding period and lineId downloads the company PDF. Only GET/OPTIONS; strict query allowlists; the authenticated context binds employee identity before Payroll storage. No client employee/scope/role selector, role elevation, direct workbook download or new Function. Separate self-service context reads the private server-side workbook and deliberately allowlists list metadata. Ownership is checked before closed record/payment validation; issued snapshot, payment proof and YTD checks are reused. Unknown, other-owner, unpaid and unissued IDs are not found. PDFs require an issued company snapshot, not legacy paid-only PDFs. Responses are private/no-store and files remain behind backend auth.

Read-only auto-load; local month filter; account reset/expiry clears list and blocks stale list or PDF completions. Issued PDFs use immutable snapshots and existing fonts/company branding/YTD. Reading and downloading never writes, issues, pays or sends email. Existing 0.20 features remain. No historic slips are manufactured from carry-in; pre-migration PDF import, 2027, departed-user delivery and live messaging remain outside this release. Keep all current workbooks and production OT_WRITE_ENABLED=false.

Validation: 204 tests pass on Node22.23.4/24.22.1; final shipping production HTML built on Node22. Six new synthetic cases cover own versus CEO scope, all employee roles, absent/unissued and guessed documents, multi-month history and immutability, damaged proofs, inactive/unregistered/disabled/mismatched identities, read-only files, signed API methods/queries/IDOR/caches and unchanged CEO-only endpoints. Browser QA confirms automatic own history, actual PDF download, empty October filter, CEO two-person list, HR own-only list, and clearing company data on account change. No company login, production storage write or role change. See START_HERE_TH.md.

---

# 0.20.0 — Integrated workflows release

Historical release 0.20.0. Sections for 0.16 and earlier below are historical, including their old limitations. Upload this combined code bundle once using START_HERE_TH.md. Keep the current three workbooks and production OT_WRITE_ENABLED=false. No additional account or privilege elevation is required from Putt to install it.

Adds HR/CEO employee registration (new Junior only), private/basic edits, dated exits and CEO-only dated OT rates; explicit pending-request transfer; CEO offline-employee batch proxy requests through the normal approval chain; own cycle/work-month filters; and CEO annual employment-income tax planning. Tax plans do not change actual withholding, closed payroll, payments or issued slips. Employee identity, role/grade/department changes and bank-data editing are outside this UI. Live email/Teams setup, 2027 data/rules/routing, issued-slip corrections and actual role-owner UAT remain outstanding.

Uses the existing twelve Functions. /api/profile?view=people|workflow and /api/salary?view=tax dispatch through existing endpoints. No new dependencies or Excel schema. HR actions never open salary storage. Workflow events are committed with request mutations in a single OT workbook CAS; registry changes overlay seed MasterData in memory on every business context. The web's effective registry is seed plus audit revisions; raw MasterData alone is not an updated export. Preserve all three private workbooks and audits. Downgrading below 0.20 after workflow events requires a reviewed data migration, as older code ignores the overlay. Tax plan revisions use the Payroll audit, separate from actual accounting records.

Mutation flow: current source version → preview → explicit confirmation with preview version and stable idempotency key. Unknown committed-response outcomes retain draft/key and freeze edits until same-key recovery; changed input cannot replay a previous key. Transfer affects only explicitly selected open PendingManager requests, never permanent head assignment or approved rows. Proxy uses existing rate/routing/batch validation and never turns entry into approval of another employee's claim. Departed owners' eligible historical requests can still complete review. Dated rates preserve previously captured request amounts.

Tax planning requires manual taxable-income classification and evidenced eligible deductions. Missing historic salary remains unknown; carry-in cannot overlap closed months. Adjustable expense assumptions are labelled. It is 2026 employment-income planning, not automated eligibility, filing or production withholding compliance.

Validation: 198 tests pass on Node 22.23.4 and 24.22.1; final shipping build produced on Node 22. Synthetic signed backend and browser checks cover the full registry→proxy→manager→HR→CEO summary→closed payroll→payment→company PDF/YTD chain, immutable issued slip, role privacy/reset, selected transfer, unknown-response retry, and narrow iframe layout. No company login, SharePoint write, production flag/role change or live messages. Physical mobile and actual role-owner checks remain deferred. See QA.md and the Thai guide.

---

# 0.16.0 — Team OT workload

Adds the scoped, read-only Team view for registered Active Senior users with matching Senior grade, and company-wide OT for HR/CEO. Uses GET /api/ot?view=team&period=2026-11&basis=cycle|work in the existing Function. Method/query and signed role gates run before storage; registered role/grade validation applies again after context. Twelve Vercel Functions remain. No new permissions, schema, dependencies, or financial workbook access.

A Senior sees work-date department records, including former staff history. Foreign-department visibility requires both the employee's current explicit named assignment and the request's submitted assigned recipient. New records use the frozen routing proof; legacy records require assignment evidence at submission time. This never opens the entire foreign department. Head changes do not transfer old pending requests: their original approval inbox remains separate from workload visibility.

Cards, employee summaries and six-period trend separate submitted, manager-approved (including HRVerified/Paid), pending-manager and rejected hours. Submitted includes rejected. Allowance days remain separate. Select payroll cycle26–25 (stored PayrollPeriod) or actual work calendar month; backfilled work does not distort work-month totals. Department filtering updates all Team cards/tables/trends locally, within server scope. Request details paginate50rows. Figures describe requests recorded in this system, not complete earlier-year history or confirmed pay. No rates, amounts, comments, reasons, salary, bank, national ID, email or employee Entra OID enters the workload payload (the API envelope still contains the caller's identity).

Automatic reads on Team navigation/period/basis reuse the busy-aware scheduler. Account reset/expiry clears new tables, cards and filters; stale async responses cannot restore them. Junior retains existing menus. Unregistered technical admin gets no business workspace. There is no production actor selector.

Validation:178tests pass on Node22.23.4 and24.22.1; build succeeds. New tests cover scope/privacy, historical departments, explicit foreign assignment changes, status/unit reconciliation, cycle versus work month, trend, role/grade agreement and shared-endpoint bypass rejection. Synthetic browser QA uses shipping modules and signed in-memory fixtures: Senior6.5h/4.5approved/1.5pending/0.5rejected, named foreign filter1h, work-November5h versus cycle6.5h, work-October1.5h, company-cycle8.5h, empty month, Junior/admin reset and HR without financial menus. No live company login, SharePoint write, role change or production write-flag change. Physical-mobile and actual Senior/HR/CEO checks remain deferred.

Keep current workbooks and OT_WRITE_ENABLED=false. No new account is needed from Putt to prepare this release. The ZIP is ready for the user's existing upload process; deployment is not performed here. Earlier release history follows.

# 0.15.0 — Batch OT and automatic reads

Restores the agreed multi-entry workflow: add/remove independent form rows (1–20), submit once through the existing /api/ot action submitBatch. Shared single/batch construction applies the same work-date, units, rate, manager, cycle, overlap and duplicate policies. An isolated validation view includes earlier draft rows, so internal overlaps/duplicates fail with a safe one-based batchRow. Every row validates before one conditional workbook save; no partial commit. Per-item IDs, frozen routing evidence and independent decisions remain. A batch manifest plus deterministic row IDs allows exact actor/input replay after a committed response loss. No schema changes or new Function.

Batch bodies are bounded to96KiB on /api/ot (other POST routes remain8KiB); maximum20rows. UI retains entered values after a known failure. For uncertain writes it retains the batch key/input and disables editing until retry or a GET confirms the complete batch. Own OT rows now include batchId for reconciliation. Global write flag, identity/origin checks, CAS and workbook allowlists stay in force.

The shared auto-load scheduler reads the active permitted view after workspace open, navigation or period selection. It waits behind the existing busy runner, coalesces to the newest queued view, drops pending work on account reset and does not poll/retry automatically. Profile overview maps to own OT; no hidden financial prefetch. Existing load actions remain as manual refresh. Normal reads preserve unsent rows; account/session reset still clears them.

Validation:170tests pass on Node22.23.4 and24.22.1; production builds succeed. Eight new cases cover atomic mixed batches, internal/existing overlap, independent decisions, bounds/forgery, stale snapshots, CEO per-item self approval, committed-response-loss replay, and permission/busy/reset-aware read scheduling. Browser QA uses real shipping modules and signed in-memory backend fixtures: automatic own-data reads, read-only add/delete, a successful two-row mixed batch and automatic list refresh, lost-response locked input then same-key retry with exactly three total rows, and row2 validation preserving both inputs. No live company account, SharePoint mutation, role change or production write flag change.

Use START_HERE_TH.md. Keep all existing workbooks and OT_WRITE_ENABLED=false for this rollout. Actual deployment remains the user's next step. Earlier release history follows.

# 0.14.0 — Prototype design integration

Uses the user's approved People & Payroll reference image: fixed navy sidebar, lime selected navigation, workspace breadcrumb and actual-role chip, branded dashboard cards, Payroll cards/department filtering and sticky employee column. The original prototype remains a separate reference; the live UI has no demo role selector, seeded company figures, or links pretending that undeveloped prototype features work.

Junior has overview/request/list entries; Senior adds the existing assigned inbox. These are presentation subviews of the same OT capability. HR/CEO operations remain behind the exact verified workspace policy and server checks. The overview reads only the signed own-OT response and shows all available rounds, with an explicit scope label; it starts unknown until loaded. Payroll summaries come from the full current API response, keep unknown salary totals unknown, and label salary completeness separately from payment. Department selection filters only the visible employee table; Excel and top cards still cover the full round. No request/export source is changed by filtering.

Responsive navigation collapses to a drawer; selecting a menu or Escape closes it. Forms and all existing IDs/modules remain. Reset clears new metrics and filters as well as legacy tables. No auth, Entra/SharePoint permission, financial calculation, workbook schema or dependency changes. Health reports0.14.0;12API Functions remain. Keep the current Excel files and OT_WRITE_ENABLED=false. 0.14 can replace0.12 directly;0.13 installation is unnecessary.

Validation:162 existing scenario tests pass on Node22.23.4/24.22.1; production build succeeds on both, with final CSS/markup rebuilt on Node22.23.4. Synthetic browser QA checks real shipping modules with signed in-memory backend fixtures: dashboard1record/1.5hours/1verified; request/list isolation and disabled read-only submit; CEO Payroll missing-salary totals/completeness; one-department filtering retaining full-round cards; HR navigation and old finance metrics/table cleared; unregistered admin denial. A390px iframe layout checks drawer open/close and selected list view, including logout header spacing. This is narrow-viewport QA, not a real mobile-device test. Original hosted reference needs sign-in in this browser, so visual matching uses the user's attached image. No real employee login or live data/role/access mutation occurred.

Use START_HERE_TH.md. This package prepares the UI for the user's existing Vercel deployment; it does not claim a deployment has occurred. Actual CEO/HR validation, financial preparation, offline entry, broader team view, pending transfer, notifications, tax prediction and2027 transactions remain separate work.

The following sections retain earlier release history.

# 0.13.0 — Role-based workspace

Replaces the long test-page layout with a verified-employee workspace: Junior/Senior own-profile and OT views, HR review/summary/approver-management views, and CEO financial views. Each view is opened individually from navigation. Senior/CEO OT navigation includes the existing assigned-approval inbox; this does not expand department visibility. Business panes are hidden until the signed own-profile response passes presentation-policy validation. Active Entra claims and the registered effective roles must agree; empty claims allow the existing Junior fallback only. No client-side role grant is introduced; all server authorization remains in force.

Login is followed by **เปิดพื้นที่ของฉัน**. The workspace reads its write-mode indicator from the authenticated profile response and defaults to read-only when absent. Switching account, reset, logout, or expiry clears navigation and existing data. Technical diagnostics remain in a collapsed administrator section. Unregistered admin accounts receive a dedicated explanation rather than being added to the employee register.

No financial calculation, approval routing, permission, workbook schema, dependency, or transaction policy changes. The health endpoint reports0.13.0; profile adds writesEnabled. Twelve Vercel Functions remain. Keep OT_WRITE_ENABLED=false and all three live workbooks unchanged for this UI rollout. Use START_HERE_TH.md. Do not re-upload initial data or grant Putt/admin elevated roles to test it.

Validation:162tests pass on Node22.23.4 and24.22.1 with production TypeScript/browser builds. Six new policy scenarios cover each role, grade versus authority, mixed claims, verified/active/expiry gates and role expansion rejection. Synthetic browser QA exercises real shipping modules with signed backend fixtures: pre-profile hiding, Junior two-menu view/read-only OT, Senior inbox navigation, CEO Payroll, HR navigation with prior financial data cleared, unregistered admin denial with prior HR data cleared, and expiry reset. No live Microsoft login, live SharePoint mutation, mobile-device test, or actual CEO/HR login is claimed.

The following sections retain the earlier release history.

# 0.12.0 — HR approver management

Adds section12 for HR/CEO: directory without salary/private identity fields, per-employee current assignment, future-effective head changes, impact preview, explicit confirmation and append-only history. Junior/Senior cannot access the management endpoint; role checks happen before opening storage. Existing `/api/profile` dispatches `?view=approvers` to GET directory/POST preview or commit, preserving12Vercel Functions and the own-profile route.

Business policy in this release: **KeepAssigned**. Existing pending requests remain with their original assigned approver, who must retain current Active registration and actual Entra Senior/CEO authority. New submissions use the effective head; backfilled work still routes by submission time. This release does not transfer pending requests. Juniors/HR may be assigned to a registered Senior/CEO; Senior employees require a registered CEO. Changes do not grant Microsoft roles. Registry ExpectedRole is required for selectable elevated candidates, and the actual claim is verified at decision time.

Assignments and per-request routing proofs are bounded, versioned base64 JSON parts plus checksummed commit records in the existing OT AuditLog (`ap12-` IDs). Head changes and request submissions use the same workbook CAS, eliminating cross-file commit races. MasterData employment dates, departments/grades and initial assignment stay untouched; current own profile and OT routing compose the initial registry with these events. No new Excel files/sheets/columns, Graph permissions, secrets or Entra roles. No Payroll workbook reads on the management route; no MasterData/Payroll mutations. Base64 is not encryption; the OT folder must remain private to authorized database custodians and the API app.

Future dates use Thai calendar days (today takes effect after commit), no backdating, no inserting before an existing future head schedule, within2026. Retrying the same operation after a lost response returns the recorded result. Source/preview validation and CAS reject concurrent stale writes. Multipart corruption stops processing. Existing frozen financial records remain unchanged. The global write flag still blocks persistence; in read-only mode HR may inspect a preview while the confirmation is disabled. OT submission/decision buttons now also stay disabled in read-only mode, busy states and reset/expiry.

Use START_HERE_TH.md. The supplied ZIP is code only; keep all three live company workbooks in place. After real head-change events exist, do not downgrade to0.11 without a migration, because earlier code ignores these overlays. Do not manually edit assignments in Excel while web routing is active.

Validation:156tests pass on Node22.23.4 and Node24.22.1; production TypeScript/browser build passes. Synthetic browser QA checks preview, pending ownership, history, safe literal text, read-only controls, Junior denial, reset and response-loss replay. Prepared register integration remains in memory only; live deployment and HR/CEO accounts are not exercised by this package. Remaining rollout, payroll entry, offline OT entry, pending transfer, notifications, tax prediction and2027 setup are separate work.

The following sections retain the earlier release history.

# เพิ่มใน 0.11.0 — Employee register readiness

Backward-compatible parsing and real-register preparation, still 12 Vercel Functions. Optional columns: Employees PortalAccess / ExpectedRole / DisplayNameThai / DisplayNameEnglish / Position / SystemStartDate; EmployeePrivate StartDateStatus; EmploymentHistory ApprovalScope; OTRates InternationalDailyRate. Disabled permits blank account identifiers without payroll exclusion. ExpectedRole bounds token roles and never grants an absent elevated claim. Assigned scope permits only the explicitly mapped Senior to approve a Junior across departments. Unknown actual hire dates stay blank and never become false new starters. Explicit international daily rates replace the legacy hourly-times-eight fallback only when the new column exists. New closed snapshots retain bilingual names/positions; existing financial history stays frozen. Profile uses the bounded prefixed-OOXML parser.

Company workbooks are a separate, unactivated private package, with no salary, carry-in, requests, closure, payments or invented hire dates. HR web reassignment/pending transfer, email/Teams, tax prediction and complete2027 routing remain pending. See START_HERE_TH.md for the staged update.

# เพิ่มใน 0.10.0 — Opening YTD and company payslips

- Existing /api/payments retains12Vercel Functions. GET adds opening/locked/companySlip/ytdPreview fields. POST actions opening and issue use signed CEO + Active registration, Origin, JSON, UUID, current sourceVersion and typed employeeCode.
- Manual2026 carry-in covers Jan-Oct only,3 explicit nonnegative exact-cent fields plus required literal reference. Blank is not zero. CEO can append revisions until first company slip for that employee/year. Overlapping tracked Jan-Oct closed lines reject setup.
- Versioned gzip JSON snapshots and checksums are split into bounded500-character AuditLog parts plus a commit manifest and operation evidence. Each operation uses one conditional Payroll save. No new worksheets/columns, no rewriting MasterData/OT/Runs/Lines/Payments or financial frozen history.
- November/December YTD uses period basis, opening once plus evidenced individual paid earlier periods and current paid period; missing prior closure/payment blocks issuing. Cross-year paidDate blocks for policy review. YTD income is slip gross including benefits, not taxable-income calculation. Actual withheld tax and SSF stay separate from forecasts.
- Issuance stores one immutable company-slip snapshot per PaymentId. Existing0.9.1 payments migrate without re-confirming payment. GET PDF returns frozen company template after issue, otherwise legacy monthly PDF. Actor/key replay, CAS races and unknown outcomes use existing safeguards; GET before retry.
- Embedded company header and stamp were extracted unchanged from the original user-supplied workbook. No original workbook or employee data ships. Handwritten signature is not reproduced; authorizer states confirmation through the system. Position is shown as unavailable when absent from the frozen source.
- Absence is an additional draft adjustment category, included once in deductions/closed OtherDeductions/export and shown separately in company PDF; legacy frozen payloads without that category remain compatible.
- New-year opening helper returns zero and retains prior-year data. Full2027 transactional workbook/routing/cycle setup is still pending; current production API/storage stays2026. Email, tax-rate automation, correction/reopen/reverse payments and employee portal remain outside this release.

# แก้ไข 0.9.1 — Vercel Hobby function limit

รวม PDF ลงใน api/payments.ts โดย dispatch GET ที่มี lineId ไปยัง paid-only PDF route เดิม ใช้ CEO/method/query validation เดิมทั้งหมด เหลือ12API Functions จาก13 ฟีเจอร์จ่าย/สลิปและข้อมูลExcelไม่เปลี่ยน

เมื่ออัปเกรดจาก0.9.0ที่อัปโหลดแล้ว ต้องลบ api/payslip.ts ในGitHubด้วย การอัปโหลดทับอย่างเดียวไม่ลบไฟล์เก่า build guardจะบอกจุดนี้หากยังมี13ไฟล์

# เพิ่มใน 0.9.0 — บันทึกจ่ายรายคนและสลิป PDF

- GET /api/payments?period=2026-MM: signed CEO + Active registration ก่อนอ่านไฟล์ คืนทะเบียนจ่ายจาก Closed08 run และ Lines ที่ตรวจสอบกับ frozen snapshot แล้ว
- POST /api/payments: exact lineId/netCents/employeeCode acknowledgement, real valid nonfuture Thai paidDate, literal bounded reference, sourceVersion และ actor-bound UUID; ไม่รับยอดแบ่งจ่าย
- หนึ่ง conditional Payroll save เขียน Payments, PayslipDeliveries (AwaitingEmailSetup, recipientว่าง,0attempts) และ audit checksumพร้อมกัน ไม่มีการแก้ Runs/Lines/OT/Master หรือเรียกธนาคาร/บริการอีเมล
- GET /api/payments?period=2026-MM&lineId=...: CEOเท่านั้น ต้องมี paymentและหลักฐานต่อlineครบ ใช้ยอดและชื่อของรอบปิด ส่ง application/pdf/private no-store ไม่เผยเลขบัตรประชาชน บัญชีธนาคาร หรือข้อมูลคนอื่น
- PDFKit0.20.2 + embedded Noto Sans/Noto Sans Thai (SIL OFL1.1, ดู server/fonts-NOTO-LICENSE.txt) ไม่ต้องติดตั้งฟอนต์บนVercel สลิปใช้รูปแบบคงที่ที่แก้ใน server/payslip.ts
- retryUUIDเดิมคืนผลเดิม; keyใหม่ของคนที่จ่ายแล้วถูกปฏิเสธ; concurrent writesใช้CASเดิม; unknown outcome ให้GETก่อนเสมอ ไม่มีauto-retryการเขียน
- paid statusไม่แก้ snapshotหรือsourceVersionประวัติของรอบปิด รายงานExcelระบุว่าไม่แสดงสถานะจ่าย แยกดูทะเบียนที่หัวข้อ10
- ยังไม่ส่งอีเมล ไม่มี Mail.Send/secret/environmentใหม่ ยังไม่รองรับแบ่งจ่าย reverse/refund/reopen/slip correction/employee self-service
- ใช้ ZIP อัปโหลด backend/ ไปที่ repoเดิมตาม START_HERE_TH.md ไฟล์Excelและการตั้งค่าทั้งหมดคงเดิม

# MS OT API — Payroll Close Pilot 0.8.0

อัปเดต Backend เดิมบน Vercel เพื่อให้พนักงานส่งคำขอ หัวหน้าอนุมัติ/ปฏิเสธ และ HR ตรวจเป็นชุด โดยใช้ MasterData.xlsx และ OT_Data_2026.xlsx บนไซต์ MSPayrollTest เดิม ยังเป็นระบบทดสอบ ไม่ใช่ Payroll พร้อมใช้จริง

## เริ่มใช้งาน
อ่าน START_HERE_TH.md ใน ZIP ขั้นตอนครบอยู่ในไฟล์นั้น อัปโหลดเฉพาะสิ่งที่อยู่ภายใน backend/ ไปยัง root ของ GitHub private repository M-Sullivan007/ms-ot-api เดิม ไม่อัปโหลด ZIP หรือ backend ครอบอีกชั้น และไม่อัปโหลด Excel ทดสอบลง GitHub

## สิ่งที่เพิ่ม
- GET /api/ot: ตรวจ token → พนักงาน Active → อ่านเฉพาะคำขอของตน และรายการ PendingManager ที่ตนมีสิทธิ์ตัดสินใจ
- POST /api/ot action submit: รองรับ OT รายชั่วโมง/นอกสถานที่วันธรรมดา/นอกสถานที่วันหยุด/ต่างประเทศ ระบบคำนวณจากเรทที่มีผลวันทำงานบน Backend ผู้ใช้ส่ง EmployeeId, Amount, Status หรือผู้อนุมัติเองไม่ได้
- POST /api/ot action decide: ผู้อนุมัติต้องเป็นพนักงาน Active ที่กำหนดในสายงานปัจจุบัน มี verified Entra Senior หรือ CEO และเป็น AssignedApproverId ของรายการ ห้ามอนุมัติตนเองผ่าน endpoint ตัดสินใจ ส่วน CEO self-approval เกิดตอนส่งตามนโยบาย
- Senior อนุมัติ Junior ที่อยู่แผนกตนและตนเป็นหัวหน้าที่ตั้งไว้เท่านั้น; งาน Senior ต้องให้ผู้อนุมัติ Entra CEO ตัดสินใจ การใช้ Grade Senior อย่างเดียวไม่ยกระดับสิทธิ์
- อนุมัติได้ทีละรายการ; ปฏิเสธต้องมีเหตุผล; Version กันคำตัดสินเก่า
- คำขอ, Approvals, Cycles และ AuditLog บันทึกใน workbook update เดียว ข้อมูลเดิมทุกส่วนที่ไม่เกี่ยวข้องคงเดิมในระดับ OOXML bytes
- Idempotency-Key เป็น UUID ที่ browser เก็บไว้ระหว่างการลองคำขอเดิมซ้ำ บันทึก audit ผูก key กับ actor และ hash ของ input ป้องกันคำขอเดิมซ้ำหลังผล HTTP ไม่แน่นอน
- อ่านโปรไฟล์/ตรวจบทบาทจาก 0.2.0 ยังใช้ได้ Login, client IDs, redirects และ OIDC federated credential เดิม

## เพิ่มใน 0.8

- GET /api/payroll-close?period=2026-MM คืน eligibility/state/recovery เฉพาะ signed CEO และทะเบียน Active POST action close/cancel ต้อง typed acknowledgement ตรงเดือนและ UUID operation
- ก่อนปิดต้องมีสรุป OT ล่าสุด CEOConfirmed ข้อมูลเงินเดือนครบ ไม่มีงานค้าง/ยอดสุทธิติดลบ และ OT ตรงสรุป
- บันทึก freeze ถาวรใน Cycles.Status=PayrollFrozen:<UUID> และแผน hash/actor ใน OT AuditLog ก่อน re-read ทุกแหล่งและ conditional-save Runs/Lines/snapshot ไป Payroll
- OT submit/manager decision/HR review/summary/แก้ร่าง/ฐานเงินเดือนที่กระทบรอบ frozen หยุดเขียนผ่านแอป การเปลี่ยนฐานเดือนอนาคตยังทำได้
- แผนงานค้างทำต่อด้วย actor/key/source เดิมได้ หากแหล่งข้อมูลเปลี่ยนให้ยกเลิกและตรวจใหม่ ไม่ recompute แล้วใช้การยืนยันเก่าครอบยอดใหม่
- Cancel เขียน marker ที่ Payroll ก่อนเปิด OT เพื่อให้ close เก่าที่กำลังทำงานอยู่แพ้ CAS บน Payroll หากสะดุดระหว่างยกเลิก ทำขั้นคืน OT ต่อได้ ไม่ลบประวัติ และยกเลิก Closed run ไม่ได้
- Runs เก็บ source-summary ID/revision, Lines รายคน และ full frozen view แบบ schema8 p08:gzip/base64 ใน EmployeeMovementsSnapshot พร้อม SHA256 audit จำกัด250คน/262144raw bytes/16000encoded characters
- GET /api/payroll และ export สำหรับ Closed run ใช้ snapshot ที่ตรวจ checksum/Line reconciliation อ่านยอด รายละเอียดส่วนบุคคล และเข้า–ออก ณ เวลาปิด ไม่ใช้ Master/เงินเดือนปัจจุบันมาคำนวณประวัติใหม่
- Closed export ใช้ stable frozen-version header และชื่อ CLOSED.xlsx หัวรายงาน/สถานะปิดรอบแยกจากร่าง ยังคงระบุว่ายังไม่ยืนยันจ่าย
- ไม่เพิ่ม Payments ไม่โอนเงิน ไม่สร้าง/ส่งสลิป ไม่เปลี่ยนผลตรวจรายแถวหรือ input เงินเดือนจากการปิด
- ไม่แก้ schema Excel หรือการตั้งค่าเดิม เป็น workflow ตามลำดับสองไฟล์พร้อม recovery ไม่อ้าง ACID หรือ distributed transaction ต้องยังตรวจ actual provider behavior/สำรองและกู้คืนก่อนเปิดจริง
- รุ่นทดสอบให้ CEO ปิดก่อนวันที่25ได้เมื่อยืนยันชัดเจน ผลคือหยุดรับ OT ใหม่ของรอบนั้นทันที ไม่มี auto-carry และยังไม่มี reopen/closed-run adjustment UI

## เพิ่มใน 0.7

- GET /api/ot-summary?period=2026-MM: HR/CEO ที่เป็น Active เท่านั้น ไม่อ่าน Payroll workbook และไม่ส่งเงินเดือนหรือข้อมูลธนาคารผ่านสรุป
- POST action submit ใช้ signed HR ส่วน confirm/return ใช้ signed CEO ตรวจบทบาทและ action ก่อนเปิด storage
- HR ส่งสรุปทั้งบริษัทได้หลังรายการในรอบเป็น HRVerified หรือ Rejected ครบ ตรวจ HR decision/actor/version และชุดหลักฐาน/ยอดทุกชุด ไม่ยืนยันแทนหัวหน้าหรือ HR
- เก็บ full snapshot รายการ ชื่อ แผนก ณ วันทำงาน ชั่วโมง/วัน เรท เหตุผล สถานะ และยอด ใน ReviewBatches เดิม แยกด้วย BatchId prefix summary07- จากหลักฐาน HR รายรายการ
- RequestVersions ของแถวสรุปเก็บ s07: + gzip/base64 JSON แบบมี schema จำกัด250รายการ,262144bytesก่อนบีบอัด และ16000ตัวอักษรหลังบีบอัด ไม่ใช่ encryption ไม่มีการเปลี่ยนโครงสร้าง Excel
- CEO ยืนยันเฉพาะสรุปรุ่นที่ส่งไว้ ถ้าข้อมูลล่าสุดเปลี่ยนต้องส่งใหม่ เก็บ snapshot เดิมพร้อมประวัติ Superseded ไม่ให้รายการใหม่เข้ายอดที่ยืนยันแล้วเงียบ ๆ
- CEO ส่งกลับต้องมีเหตุผล เก็บเหตุผลใน AuditLog; HR ส่งใหม่เป็น revision ใหม่ เลข revision ใช้ลำดับร่วมกับชุดตรวจ HR
- การยืนยันเปลี่ยนเฉพาะ ReviewBatches และ AuditLog ไม่เปลี่ยน Requests/Approvals/เงินเดือน/การจ่าย
- Body ยอมรับเฉพาะ action/period/sourceVersion/comment และตัวอ้างอิงรุ่นจาก server สำหรับ CEO ไม่รับรายการ/ยอด/actor/status จาก client ใช้ actor/action-bound UUID idempotency และ conditional save เดิม
- ตัวกรองแผนกเปลี่ยนตารางและยอดขอบเขตเดียวกัน ส่วนปุ่มระบุชัดว่าทำทั้งบริษัท HR เตรียมรุ่นใหม่เห็นข้อมูลล่าสุด CEO เห็นรายละเอียดที่ freeze ตอนส่ง
- ร่าง Payroll ยังรวม evidenced HRVerified OT ตามเดิม โดยแยกแถวสรุปบริษัทออกจากการนับหลักฐาน HR ไม่มีการนับเงินซ้ำ
- ในรุ่น0.7ยังไม่มีปิด Payroll หรือผูก PayrollRuns กับสรุป ส่วนนี้เพิ่มใน0.8แล้ว การเขียนสรุปยังหยุดถ้า OT cycle ไม่ใช่ Open หรือมีคำขอ Paid
- ใช้การตั้งค่า ไฟล์ Excel และบทบาทเดิมทั้งหมด ไม่มี dependencies, permission, secret หรือ environment variable ใหม่

## เพิ่มใน 0.6

- GET /api/salary: signed CEO และทะเบียน Active เท่านั้น คืนรายชื่อ Active พร้อมประวัติเงินเดือนและ sourceVersion ไม่ส่งข้อมูลธนาคาร/เลขบัตรประชาชนจาก endpoint นี้
- POST /api/salary action set: ตั้งฐานเริ่มวันที่ 1 ของเดือนปี 2026 ด้วย employeeId, effectiveMonth, monthlySalary, reason และ sourceVersion มีหน้าตรวจสรุปก่อนยืนยัน
- เพิ่ม SalaryHistory ใหม่ ปิดช่วงฐานก่อนหน้าถ้าทับช่วงใหม่ และคงยอดเดิมไว้ ถ้ามีฐานที่กำหนดล่วงหน้าอยู่จะปิดช่วงใหม่ก่อนวันเริ่มฐานถัดไป ไม่ลบหรือแก้ยอดของประวัติเดิม
- เดือนเริ่มใช้ที่มีประวัติแล้วถูกปฏิเสธ รุ่นนี้ยังไม่มีหน้าแก้ฐานผิดในเดือนเดิม และไม่ให้การเปลี่ยนกระทบรอบ non-Draft หรือหลักฐาน Payments ที่มีอยู่
- MonthlySalaryInputs เดิมมีลำดับแรก เดือนที่ทำงานเต็มเดือนและมีฐานเต็มช่วงอ่าน SalaryHistory อัตโนมัติ ยอดเดือนเริ่ม/ออกกลางเดือนยังให้ CEO กรอกจริง
- POST /api/payroll รองรับ salaryMode=base หรือ override: base ไม่รับฟิลด์ salary และบันทึกเฉพาะ Adjustments การแก้โบนัสจึงไม่แปลงฐานเป็นยอดเฉพาะเดือนโดยไม่ตั้งใจ ถ้าไม่มี salaryMode ยังคงพฤติกรรมและ retry hash ของ 0.5
- เมื่อคืนยอดเฉพาะเดือนไปใช้ฐานที่ใช้ได้ ระบบเก็บ MonthlySalaryInputs เดิมเป็น JSON audit chunks ก่อนล้างช่องของรายการเดิมเพื่อให้ parser ข้าม ไม่ลบโดยไม่มีสำเนา
- SalaryHistory/AuditLog บันทึกใน conditional workbook save เดียว ใช้ stale-source check, UUID idempotency ผูก actor/input และ CAS probes เดิม
- หน้าฐานเงินเดือนล้างผล/แบบฟอร์มเมื่อ sign-out เปลี่ยนบัญชี หรือหมดอายุ และล้างร่าง Payroll หลังตั้งฐานสำเร็จ
- ใช้ Excel เดิมทั้งหมด ชุด 0.6 ไม่มี Excel ให้เปลี่ยน ไม่เพิ่ม dependencies, environment variables, roles หรือ Graph permissions

## เพิ่มใน 0.5
- GET /api/payroll?period=2026-MM: ตรวจ signed CEO ก่อนเปิดไฟล์ แล้วตรวจทะเบียน Active อ่าน MasterData, OT_Data_2026 และ Payroll_Data_2026 จากปลายทางเดิม
- POST /api/payroll action save: แก้ยอดร่างรายพนักงาน/เดือน จำนวนเงินตรวจเป็นสตางค์บน Server รับเฉพาะฟิลด์ที่กำหนด ไม่ให้ผู้ใช้ส่ง OTAmount, Status, Actor หรือ NetPay มาบังคับยอด
- รวมเฉพาะ HRVerified ที่มี Approvals ขั้น HR และ ReviewBatches ตรง RequestId/Version/Actor ไม่รับสถานะอย่างเดียว รายการรอหัวหน้าหรือรอ HR แสดงแยก ไม่ย้ายรอบเอง
- เงินเดือนรอบนี้เก็บ MonthlySalaryInputs ส่วนค่านายหน้า/Refer, Bonus, OtherIncome, Car, Phone, SocialSecurity, TaxWithheld, Loan และ OtherDeduction เก็บ Adjustments ภาษีหักจริงเป็นหนึ่งรายการ ไม่บวกซ้ำจากสองหัวตาราง
- เดือนเข้า–ออกงานและเงินเดือนเปลี่ยนระหว่างเดือนต้องกรอกยอดจริงเอง ไม่ prorate อัตโนมัติ การบันทึกรอบนี้ไม่แก้ SalaryHistory; เดือนถัดไปอ่านฐานเดิมถ้ามีหรือรอ CEO กรอกใหม่
- ทุกคนที่ทำงานในเดือน รวมพนักงานลาออกที่มีผลในเดือนหรือมี OT ย้อนหลังที่ตรวจแล้ว แสดงในร่าง รายงานเข้าใหม่/ลาออกใช้วันที่มีผล ไม่ใช้วันที่แก้ข้อมูล
- รอบ non-Draft หยุดการแก้ยอดและไม่คำนวณทับประวัติ ใน0.8อ่าน/ส่งออก Closed snapshot แบบp08ได้ ส่วนรอบปิดรูปแบบเก่าที่ไม่รองรับยังหยุดด้วย payroll_period_closed
- GET /api/payroll-export?period=... ต้อง bearer CEO และ X-Payroll-Version ตรงกับ hash ของ snapshot สามไฟล์ที่อ่านบนหน้า ป้องกันส่งออกคนละรุ่นแบบเงียบ ๆ
- XLSX สร้างใหม่จากข้อมูลที่ตรวจสิทธิ์แล้ว คงหมวดและลำดับหลัก Monthly Record, มี OT detail และตารางเข้าใหม่/ลาออก ไม่แจกไฟล์เงินเดือนต้นแบบหรือ sheets สลิปเดิม หน้าเว็บและ Excel เป็นฉบับร่างทั้งหมด
- การพิมพ์ใช้ A3 แนวนอน 2 หน้าตามแนวกว้าง ไม่บังคับอัดคอลัมน์ทั้งหมดเป็น A4 หน้าเดียว ตรึงหัวและข้อมูลระบุตัวพนักงาน
- รองรับ SpreadsheetML prefix x: และ absolute package links ของ Excel Starter โดยแปลงเฉพาะสำเนาสำหรับ parser; writer เปลี่ยนเฉพาะ worksheet/table parts ที่แก้ ข้อมูลส่วนอื่นเก็บ bytes เดิม
- OT_WRITE_ENABLED ใช้ควบคุมทั้ง OT และ Payroll writes; MasterData ยังห้ามเขียน และยังใช้ disposable CAS probes เดิมก่อน workbook write ทุกครั้ง ไม่มี cross-workbook transaction

## ขอบเขต Payroll ร่าง
ยังไม่ทำ payment confirmation, Payslip, email, Tax Prediction, แก้ประวัติเงินเดือนเดิม, เปิด/แก้รอบที่ปิดแล้ว หรือหน้าค่าลดหย่อน การยืนยันสรุป OT และปิด Payroll ไม่ใช่การยืนยันจ่าย ภาษีและประกันสังคมใช้ยอดที่กรอกโดย CEO ไม่ได้คำนวณกฎหมายภาษีหรืออัตราประกันสังคม

API ของ HR/Junior/Senior ถูกปิดก่อนอ่านไฟล์ แต่บัญชี Microsoft ที่มีสิทธิ์ต้นฉบับอยู่ยังเปิดไฟล์ตามสิทธิ์ SharePoint ได้ การทดสอบใช้ไซต์ส่วนตัวเดิมและเงินสมมติ ก่อนใช้งานจริงต้องจัดสิทธิ์ต้นฉบับ Payroll ให้ตรงนโยบายบริษัท

## เพิ่มใน 0.4
- GET /api/review?period=2026-MM: เฉพาะ signed Entra HR/CEO และพนักงาน Active ดู OT รวมของบริษัทในรอบที่เลือก พร้อมแผนก ณ วันทำงานและยอดรวม หน้านี้ไม่เปิดให้ Junior/Senior
- POST /api/review: เฉพาะ signed HR ยืนยัน 1–50 รายการ ManagerApproved ที่มีหลักฐานหัวหน้าอนุมัติตรงรุ่นและ actor โดย CEO อย่างเดียวอ่านได้แต่ยืนยัน HR ไม่ได้
- ตรวจรายการทั้งชุดก่อนบันทึก: RequestId/Version/รอบ/สถานะ/หลักฐาน ต้องตรงทั้งหมด ถ้ารายการใดผิด จะไม่มีการบันทึกชุดนั้น
- เปลี่ยนเป็น HRVerified / Version+1 พร้อม Approvals ขั้น HR, AuditLog ต่อรายการ และ ReviewBatches ที่เก็บรุ่นคำขอและยอดรวมเป็นสตางค์ใน snapshot
- ReviewBatches.ConfirmedBy/ConfirmedAt ยังว่าง ไม่สร้างหลักฐานว่า CEO ยืนยันจ่ายเงิน คง Requests.BatchId ของการส่งเดิมไว้
- รหัสชุดผูก Idempotency-Key กับ actor และ hash ของรายการที่จัดลำดับ/หมายเหตุ การลองชุดเดิมซ้ำไม่เพิ่มรุ่นหรือประวัติซ้ำ
- ใช้ตัวเขียน XLSX และ conditional-write probes เดิม ไม่ขยายสิทธิ์ Graph ไม่เพิ่ม secret หรือ environment variable
- เจ้าของ OT ที่ออกจากงานแล้วสามารถมีรายการอนุมัติเดิมให้ HR ตรวจได้ แต่ผู้กดตรวจ HR ต้องเป็น Active เสมอ
- หน้าจอมีตัวเลือกรอบ สถานะ ยอดรวม ช่องเลือกรายการ และขั้นตรวจสรุปก่อนยืนยัน แสดงข้อมูลด้วย textContent ล้างผลเมื่อออกจากระบบ/เปลี่ยนบัญชี/หมดอายุ
- การดูรายการรวมใช้ชื่อ/รหัส/แผนก/ข้อมูล OT ที่จำเป็น ไม่อ่าน EmployeePrivate ส่งออก ไม่มีเงินเดือน บัญชีธนาคาร เลขบัตรประชาชน หรือ object ID ของพนักงานอื่น

## สถานะที่ผู้ใช้ยืนยันแล้วก่อนรุ่นนี้
บน 0.3 Admin/TEST002 ส่ง 1.5 ชั่วโมง 150 บาทได้ Putt อนุมัติแล้ว ผู้ใช้ตรวจ Excel พบ ManagerApproved/Version2 และถอน Graph Explorer Sites.FullControl.All แล้ว ทั้ง User consent และ Admin consent ไม่เหลือสิทธิ์นั้น
ผู้ใช้ยืนยัน 0.4 HR ตรวจ TEST002 และ 0.5 หน้าเว็บ/Excel ร่างตรงกันที่50150.00 ต่อมา0.6ตั้งฐานทั้งคู่สำเร็จ ธันวาคม50000.00 และตรวจ HR TEST001 เพิ่มแล้ว พฤศจิกายน50300.00/OT300.00/รอตรวจ0 ล่าสุด0.7 CEO ยืนยันสรุปรุ่น3ยอด300.00แล้ว เราไม่ได้แก้ไฟล์จริงบน SharePoint จากที่นี่ 0.8รออัปโหลดและปิดรอบทดสอบผ่านหัวข้อ9ตาม START_HERE_TH.md

## ค่าประจำระบบ
| รายการ | ค่า |
| --- | --- |
| Tenant | d048c2b6-81bf-4ac9-90d7-d725bb19581b |
| MS OT System SPA | 41a93188-c398-4cfa-a58a-128b806989ad |
| MS OT API | 7c75a2fa-42e0-42a6-9791-c6feb4c0f591 |
| API scope | api://7c75a2fa-42e0-42a6-9791-c6feb4c0f591/access_as_user |
| Production | https://ms-ot-api.vercel.app |
| Vercel issuer | https://oidc.vercel.com/mandsullivan |
| Vercel audience | https://vercel.com/mandsullivan |
| Vercel subject | owner:mandsullivan:project:ms-ot-api:environment:production |
| SharePoint site ID | mandsullivan.sharepoint.com,eddb4fc1-6fdf-403f-acbf-8869de973731,d6e3b333-a15b-4df4-b207-2098fc450e18 |
| Fixed library paths | OT/MasterData.xlsx, OT/OT_Data_2026.xlsx, OT/Payroll_Data_2026.xlsx |

ยังไม่ทำให้ deployment configuration เป็นระบบหลายไซต์/หลายปี ก่อนใช้จริงต้องแยกชุดข้อมูล ตั้งค่าปลายทางที่ควบคุมโดย server และตรวจสิทธิ์/hosting ใหม่ตามบริบท ห้ามใช้ช่อง input จากผู้ใช้เลือกไซต์หรือไฟล์ดิบ

## Environment variables / สิทธิ์
- PUBLIC_BASE_URL=https://ms-ot-api.vercel.app (Config, Production) คงเดิม
- OT_WRITE_ENABLED=true (Config, Production) เพิ่มหลังให้สิทธิ์ write เฉพาะไซต์ทดสอบแล้ว ถ้าไม่ตั้ง การอ่านใช้ได้ แต่การเขียนถูกปิด
- ยังคง Microsoft Graph Application Sites.Selected โดยเปลี่ยน explicit site permission เดิมของ MS OT API จาก read → write ที่ MSPayrollTest เท่านั้น ไม่เพิ่ม Sites.ReadWrite.All / Files.ReadWrite.All ให้ Backend
- ไม่มี client secret; workload assertion จาก Vercel invocation header แลก token ที่ tenant token endpoint เดิม ให้ Entra ตรวจลายเซ็นและ FIC
- ไม่มีการเขียน MasterData จาก Backend ในรุ่นนี้ แม้ selected-site write สามารถเขียนไซต์ได้ตามสิทธิ์ของ app ก็ตาม endpoint จำกัดการเขียนให้ OT_Data_2026 และ Payroll_Data_2026 เท่านั้นและไฟล์ probe ชั่วคราวที่สร้างเอง

## การเขียน Excel และข้อจำกัดที่ต้องตรวจบนบริการจริง
Microsoft Graph workbook/table APIs ยังไม่รองรับ app-only ในโมเดลนี้ จึงอ่านไฟล์ XLSX แล้วแก้เฉพาะ XML parts ของ Requests/Approvals/Cycles/AuditLog/ReviewBatches และ table ranges ที่เปลี่ยน โดยเก็บส่วนอื่น รวมถึง unknown extensions, styles, drawings, formulas และ shared strings เดิม เป็น bytes เดิม ใช้ ExcelJS สำหรับอ่านและ validate เท่านั้น ไม่ serialize ไฟล์จริงทั้งเล่มผ่าน ExcelJS

การบันทึกใช้ Graph PUT content พร้อม If-Match ของ snapshot ห้าม unconditional overwrite และไม่มี automatic retry ถ้าไม่ทราบผลบันทึก ส่งและตัดสินใจใช้ operation key เดิมเพื่อค้น audit ของการ commit ก่อนหน้า

ข้อสำคัญ: เอกสาร Graph simple-upload ปัจจุบันไม่ได้ให้สัญญา If-Match สำหรับ PUT content อย่างชัดเจน รุ่นนี้จึงไม่ถือว่าการใส่ header เพียงอย่างเดียวรับประกัน concurrency ก่อนเขียนทุกครั้งจะสร้างไฟล์ข้อความเฉพาะกิจ ms-ot-cas-<UUID>.txt ใน OT แล้วตรวจทั้ง stale ETag ต้อง 412 และ concurrent same-version PUT สองคำขอต้องมีผู้ชนะเพียงหนึ่ง ตรวจ ETag ผู้ชนะอีกครั้ง แล้วลบเฉพาะไฟล์ที่สร้างเอง ถ้าไม่ผ่านจะหยุดโดยไม่เขียน workbook พร้อม conditional_write_unavailable

การทดสอบ capability นี้เป็นหลักฐานเชิงพฤติกรรมของบริการขณะนั้น ไม่ใช่ provider contract และไม่พิสูจน์ความปลอดภัยพร้อมใช้จริงทุกกรณี หากบริการ SharePoint จริงไม่รองรับ จะต้องเปลี่ยนทางเขียนเป็น connector/queue หรือ storage ที่มี conditional-update contract ชัดเจน ห้ามข้าม probe เพื่อบังคับใช้งาน ห้ามอ้างว่ามี distributed lock หรือ transaction ข้าม MasterData กับ OT workbook

ตรวจ metadata ETag ก่อนและหลังดาวน์โหลดเพื่อไม่ใช้ snapshot คนละรุ่น เช็กอีกครั้งก่อน PUT และส่ง If-Match ใน PUT จริง 409/412 ให้โหลดใหม่; 423 ให้ปิดการแก้ไข Excel/รอ; network/5xx ใน PUT จริงให้ถือผลไม่แน่นอน ไม่ส่งซ้ำอัตโนมัติ

## ความปลอดภัยและขอบเขต
- Signed RS256 user JWT v1/v2, fixed tenant/audience/SPA, scp access_as_user, exp/nbf/iat/oid ตามของเดิม
- Entra grade เป็นเพียง metadata; บทบาท elevated มาจาก signed roles เท่านั้น; Active employee binding อ่านใหม่ต่อคำขอ
- POST ต้อง JSON, exact allowed fields, allowlisted Origin, bearer, body <=8192 bytes และ UUID key; ไม่รับ cookie auth, query target หรือ arbitrary URL
- Payroll response เฉพาะ CEO มีข้อมูลที่จำเป็นสำหรับรายงานบัญชี รวม salary/bank/national ID; endpoints OT/HR ไม่ส่งข้อมูลเหล่านี้ ส่วน API ของพนักงานยังจำกัดรายการตนเอง
- ทั้ง book จำกัด 5 MiB, bounded ZIP inflate ตาม 0.2.0; OT sheets <=12000 แถว; RequestVersions สูงสุด 16000 ตัวอักษรรองรับชุด 50 รายการ; headers ต้องตรงลำดับจริง ไม่รองรับการแทรก/เปลี่ยนชื่อคอลัมน์เอง
- ประเทศไทยรอบ 26–25; วันที่ทำงานต้องผ่านแล้วใน 2026; ย้อนก่อนรอบปัจจุบันต้องมีเหตุผล; OT สูงสุด 24h ลง 30 นาที; daily claims 1 วัน; เรทมีผลวันทำงาน; เก็บจำนวนเงินเป็นสตางค์ก่อนแปลงเป็นบาท
- ยังไม่ทำแก้/เปิด Payroll รอบที่ปิดแล้ว, ภาษีอัตโนมัติ, payslip, Teams/email, CEO ยืนยันจ่ายเงินจริง, bulk manager approvals, HR edit หรือ UI จัดการพนักงาน
- ไม่เปลี่ยน Assignment required ของ Entra ; การทดสอบ HR ต้อง Assign HR ใน MS OT API ตามคู่มือ Grade ใน Excel ไม่ให้สิทธิ์ HR
- ยังคงเว็บ GitHub Pages pilot เก่าแยกกัน อย่าทดสอบเขียนสองเว็บพร้อมกัน

## ตรวจในเครื่อง
npm ci
npm test
npm run typecheck
npm run dev

localhost เปิดดู UI/health ได้ แต่ไม่ bypass Microsoft Login หรืออ่านข้อมูลจริง ไม่รวม token หรือ workbook จริงใน source

## References
- https://learn.microsoft.com/en-us/graph/api/driveitem-put-content
- https://learn.microsoft.com/en-us/graph/api/workbookapplication-get
- https://learn.microsoft.com/en-us/graph/permissions-selected-overview
- https://vercel.com/docs/oidc/azure
