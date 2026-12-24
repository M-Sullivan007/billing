// Claim codes are versioned; legacy rows and frozen payroll snapshots retain their meaning.
export const POLICY34='OT-2026-12';
export const NEW_POLICY_PERIOD='2026-12';
export const POLICY_RATE_FIELDS=['WeekdayHourlyRate','DomesticDailyRate','HolidayDailyRate','HolidayHourlyRate','InternationalDailyRate'] as const;
export const LEGACY_CLAIMS=['OT','PROV_WEEKDAY','PROV_HOLIDAY','INTERNATIONAL'];
export const POLICY_CLAIMS=['OT_WEEKDAY','DOMESTIC','OT_HOLIDAY_DAY','OT_HOLIDAY_HOUR','INTERNATIONAL'];
export const ALL_CLAIMS=[...new Set([...LEGACY_CLAIMS,...POLICY_CLAIMS])];
export const claimNames:Record<string,string>={OT:'OT รายชั่วโมง (กฎเดิม)',PROV_WEEKDAY:'นอกสถานที่วันธรรมดา (กฎเดิม)',PROV_HOLIDAY:'นอกสถานที่วันหยุด (กฎเดิม)',INTERNATIONAL:'OT ต่างประเทศต่อวัน',OT_WEEKDAY:'OT วันธรรมดาต่อชั่วโมง (ตั้งแต่ 19:30 น.)',DOMESTIC:'OT นอกสถานที่ต่อวัน',OT_HOLIDAY_DAY:'OT วันหยุดต่อวัน (เกิน 6 ชั่วโมง)',OT_HOLIDAY_HOUR:'OT วันหยุดต่อชั่วโมง (ไม่เกิน 6 ชั่วโมง)'};
export const rateNames:Record<string,string>={WeekdayHourlyRate:'OT วันธรรมดา / ชั่วโมง (ตั้งแต่ 19:30)',DomesticDailyRate:'OT นอกสถานที่ / วัน (ทุกประเภทวัน)',HolidayDailyRate:'OT วันหยุด / วัน (เกิน 6 ชั่วโมง)',HolidayHourlyRate:'OT วันหยุด / ชั่วโมง (ไม่เกิน 6 ชั่วโมง)',InternationalDailyRate:'OT ต่างประเทศ / วัน'};
export const isHourly=(kind:unknown)=>['OT','OT_WEEKDAY','OT_HOLIDAY_HOUR'].includes(String(kind));
export const isTimed=(kind:unknown)=>isHourly(kind)||kind==='OT_HOLIDAY_DAY';
// RequestedMinutes stores actual duration. Units freezes payable hours (hourly)
// or one paid day. Never derive new money from a current employee rate on read.
export function payableMinutes(r:any){const kind=r.claimType??r.ClaimType;return !isHourly(kind)?0:kind==='OT'?Number(r.minutes??r.RequestedMinutes):Number(r.units??r.Units)*60;}
export function timeDescription(r:any){const k=r.claimType??r.ClaimType,m=Number(r.minutes??r.RequestedMinutes??0),u=Number(r.units??r.Units??r.days??0),start=r.startTime??r.StartTime,end=r.endTime??r.EndTime;
 if(!isTimed(k))return u+' วัน';
 const actual=start+'–'+end+' · ทำงาน '+(m/60).toLocaleString('th-TH',{maximumFractionDigits:4})+' ชม.';
 return actual+(k==='OT_HOLIDAY_DAY'?' · คิด 1 วัน':k==='OT_WEEKDAY'?' · คิด '+(payableMinutes(r)/60)+' ชม. ตั้งแต่ 19:30':'');
}

// Actual timestamps are unchanged; callers validate duration <=24h first.
export function weekdayPayableMinutes(startMinute:number,duration:number){
 const end=startMinute+duration;let total=0;
 for(let day=0;day<=1;day++)for(const [from,to]of [[0,8*60],[19*60+30,1440]])total+=Math.max(0,Math.min(end,day*1440+to)-Math.max(startMinute,day*1440+from));
 return total;
}
