// Used by the production bootstrap and the separate local acceptance harness.
export function renderProfile(profile:any){
 const $=(id:string)=>document.getElementById(id)!;
 const adminCEO=profile.accountKind==='AdminCEOTest',officer=profile.accountKind==='HROfficer'||adminCEO;
 $('employee-name').textContent=officer?profile.displayName:profile.employeeCode+' · '+profile.displayName;
 $('employee-job').textContent=officer?(adminCEO?'Admin ทดสอบ CEO · ไม่ใช่รายการพนักงานใน Payroll':'เจ้าหน้าที่ HR · ไม่ใช่รายการพนักงานใน Payroll'):profile.department+' · '+profile.grade;
 $('employee-state').textContent=profile.status+' · '+profile.asOf;
 $('employee-roles').textContent=profile.effectiveRoles.join(' · ')+(profile.roleSource==='Application'?' (ตั้งผ่านเว็บ)':profile.roleSource==='ActiveEmployee'?' (จากทะเบียนพนักงาน Active)':' (จาก Entra)');
 $('employee-approver').textContent=officer?'ไม่ใช้กับบัญชีเจ้าหน้าที่':profile.approvalSetup==='CEO_SELF'?'CEO ยืนยันรายการตนเอง':profile.approvalSetup==='CONFIGURED'&&profile.approver?profile.approver.employeeCode+' · '+profile.approver.displayName:'ยังไม่ได้กำหนดหัวหน้าอนุมัติ';
 $('employee-profile').hidden=false;$('profile-help').hidden=true;
}
