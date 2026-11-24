export const treatmentCategories = ['Checkup & prevention','Restorative','Cosmetic','Orthodontics','Surgery','Other'] as const;
export const serviceCatalog = [
  {type:'Checkup',category:'Checkup & prevention'},
  {type:'Cleaning & scaling',category:'Checkup & prevention'},
  {type:'Filling',category:'Restorative'},
  {type:'Root Canal',category:'Restorative'},
  {type:'Crown',category:'Restorative'},
  {type:'Teeth Whitening',category:'Cosmetic'},
  {type:'Clear Aligners',category:'Orthodontics'},
  {type:'Braces',category:'Orthodontics'},
  {type:'Dental Implant',category:'Surgery'},
  {type:'Extraction',category:'Surgery'},
  {type:'Other',category:'Other'},
];
export const cairoNow = () => {
  const parts=new Intl.DateTimeFormat('en-CA',{timeZone:'Africa/Cairo',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).formatToParts(new Date());
  const value=(type:string)=>parts.find(p=>p.type===type)?.value || '';
  return {date:`${value('year')}-${value('month')}-${value('day')}`,time:`${value('hour')}:${value('minute')}`};
};
