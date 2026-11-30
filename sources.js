/* ------------------------------------------------------------------
   MEP Dashboard - data sources
   One line per Google Sheet in the Drive folder "MEP":
   https://drive.google.com/drive/folders/1He6EWGGWdvQkshhUY7Xy8P13Ofmpheld

   To add a new contractor sheet: copy a line, paste the new sheet's ID
   (the long text between /d/ and /edit in its link) and pick the discipline.
   Every tab inside a sheet is read automatically.
   `tabs` is only a back-up list used if the full-file download is blocked.
------------------------------------------------------------------- */
window.MEP_CONFIG = {
  PROJECT: 'Homeland Group',
  TITLE: 'MEP Works Progress Dashboard',
  DRIVE_FOLDER: 'https://drive.google.com/drive/folders/1He6EWGGWdvQkshhUY7Xy8P13Ofmpheld',
  REFRESH_SECONDS: 120,
  DISCIPLINES: ['Waterproofing', 'Fire Fighting', 'Electrical', 'Plumbing', 'HVAC']
};

window.MEP_SOURCES = [
  /* ---- Waterproofing ---- */
  { disc: 'Waterproofing', name: 'Waterproofing (all blocks)', id: '1MoE-MyuIGQ1BhWFnFTwjcWhcwcglkjkK4BR9wx3oBOo',
    tabs: ['TOWER 1', 'TOWER 2', 'TOWER 3', 'TOWER 4', 'TOWER 5', 'TOWER 6', 'WTP', 'Club Area', 'STP'] },

  /* ---- Fire Fighting ---- */
  { disc: 'Fire Fighting', name: 'Vishal Builders', id: '1q6Vi7gpgkfA6ZTVK8QLbDyp6zAGIyq9CWTeex3C1EIc', tabs: ['Fire Pump Room'] },
  { disc: 'Fire Fighting', name: 'Apex Fire Fighting', id: '1-AvzSHslfpSw97xRuoONIgLOIfyOnQuoQwhYNtp-gZE',
    tabs: ['Tower-03', 'Tower-04', 'Tower-05', 'Tower-06', 'Common Area', 'Terrace Floor'] },
  { disc: 'Fire Fighting', name: 'Gara Fire Fighting (LB)', id: '1M4nMxBC_qPdGGFAFC6P9lpwaYOjvCWPQclMk4rsn7iU',
    tabs: ['Zones', 'Basement Lift Lobbies'], locDefault: 'Basement' },
  { disc: 'Fire Fighting', name: 'Synoptic UB', id: '1fEHpKZUtfzy3KBhqJ6RQ14J_tXZ7-TznbpySTdL568c', locDefault: 'Basement' },
  { disc: 'Fire Fighting', name: 'Modern Agencies', id: '1Vj6YelHdZ-rkHWVUcFCYihiLirLQuZ6K4ud78MDJTWM' },
  { disc: 'Fire Fighting', name: 'Dumex', id: '1yoAwO-3F2I7d5bCyjC2bN54QtwPuubZuWIaNGrLjjvU' },

  /* ---- Electrical ---- */
  { disc: 'Electrical', name: 'Dharmendra Electrical', id: '1IfdRoRCnIuP2yh7sh1Y8O-OyRp36Or5QApKGHWM0Lr4', tabs: ['Common Areas', 'Basements'] },
  { disc: 'Electrical', name: 'FA / PA (Fire Alarm & Public Address)', id: '1eC3OAOZnmE1sXllsdQ36Yv_o-WiDfUqYhGFOW75uHh4',
    tabs: ['Tower-01', 'Tower-01 Lobbies', 'Tower-02', 'Tower-02 Lobbies', 'Tower-03', 'Tower-03 Lobbies', 'Tower-04', 'Tower-04 Lobbies',
           'Tower-05', 'Tower-05 Lobbies', 'Tower-06', 'Tower-06 Lobbies'] },
  { disc: 'Electrical', name: 'Prajapati Electrical', id: '1ENy7ys-ryw6WkN8k0CLFIrbd5G30nQlhtdewUfCgZpI', tabs: ['Tower-03', 'Tower-03 Lift looby', 'Club area'] },
  { disc: 'Electrical', name: 'Electro Craft Contractors', id: '1tF64SJOlJ--STOe2gPQ68fFZ5edzYVvFKNDya0b2vBI',
    tabs: ['T-04 DATES ', 'T-04 LOBBIES ', 'T05- DATES', 'T-05 LOBBIES ', 'T-06 DATES ', 'T-06 LOBBIES '] },
  { disc: 'Electrical', name: 'T01 - Bijliwala', id: '1l5AJTTzCuO1pv1bQmrFcKqasCdwMcqTNwBo7yYcWKBE' },
  { disc: 'Electrical', name: 'T02 - Unique Engineering', id: '18sOp7TYcCZDzS58XTM_rtjWhyHN1BlPpcuvrWpSu_yc' },
  { disc: 'Electrical', name: 'Electrical Balcony Lights', id: '1THIUaOy9iJ8eauN0jdoxQau4e3YZS3WNJPzeFsqG8dg' },

  /* ---- Plumbing ---- */
  { disc: 'Plumbing', name: 'Vipin Plumbing', id: '1fWUUOGVDWj7uKSRLGkTQBccYf5BYahi2EqPuqS5IvnU',
    tabs: ['Tower-02 flats', 'Tower-02 Balconies', 'Tower-03 flats', 'Tower-03 Balconies'] },
  { disc: 'Plumbing', name: 'T01 - Pradeep', id: '1QQ1w7fXFr0_eMDtJrX68mpX8112myPsx4WqFHaMgttk' },
  { disc: 'Plumbing', name: 'Gautam Plumbing', id: '1FrVlw3gR4KvZHh8IM94H43-mnl77WRcEN_rd7OvRz30' },
  { disc: 'Plumbing', name: 'AK Singh Plumbing', id: '1qFlGGUKwfXchLB_0a1ak7u7di6xRpP0_zIGe8y86MqQ' },
  { disc: 'Plumbing', name: 'Rajnish Plumbing', id: '11wNc70RXJ9ZrBm1SFHeVDIo9wD7-fH1DwGwA-0DqdpA' },

  /* ---- HVAC ---- */
  { disc: 'HVAC', name: 'Smartcool HVAC', id: '16L5cSz3tV-ZHbPXK36qfxDFkZEM-gzhlIGubis7NiPY',
    tabs: ['Tower-01', 'Tower-02', 'Tower-03', 'Tower-04', 'Tower-06'] },
  { disc: 'HVAC', name: 'CCS HVAC', id: '1vWRTD7HKtdcBDD_SbAaaQNgHZvlLoWxBMIA3A66FwrI',
    tabs: ['Common areas', 'Tower-01 Lobbies', 'Tower-02 Lobbies', 'Tower-03 Lobbies', 'Tower-04 Lobbies', 'Tower-05 Flats', 'Tower-05 Lobbies',
           'Tower-06 Lobbies', 'Basements Lobbies', 'Basement ventilation'] }
];
