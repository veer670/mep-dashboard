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
  /* The dashboard has one switch per group (MEP / Facade). Each discipline belongs to one group. */
  GROUPS: {
    'MEP': ['Waterproofing', 'Fire Fighting', 'Electrical', 'Plumbing', 'HVAC'],
    'Facade': ['FHC Shafts'],
    'Interior': ['Flats', 'Lobbies', 'Staircase', 'Club']
  },
  INTERIOR_FOLDER: 'https://drive.google.com/drive/folders/1R0DbE0_jhxvEFfIBac8AaGoYEYfyCQNg',
  FACADE_FOLDER: 'https://drive.google.com/drive/folders/17ZfIm0JYFPyTgzNu5kyA95v4zoXrjlTh'
};
window.MEP_CONFIG.DISCIPLINES = [].concat.apply([], Object.keys(window.MEP_CONFIG.GROUPS).map(function (k) { return window.MEP_CONFIG.GROUPS[k]; }));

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
           'Tower-06 Lobbies', 'Basements Lobbies', 'Basement ventilation'] },

  /* ================= FACADE  (Drive folder 17ZfIm0JYFPyTgzNu5kyA95v4zoXrjlTh) =================
     "Blackteak" (a material list) is not a progress sheet, so it is not added.
     The "Granite" sub-folder was empty when this was set up - add its sheets here as new lines. */
  { disc: 'FHC Shafts', name: 'FHC Shafts Updation', id: '1KqskakYCXU2OmQBrm5jqHEP3hnpdqgoH2flQdYMWQmo',
    tabs: ['Status', 'Commercial'], rowsAreUnits: true, towerInStage: true, skipTabs: ['Points'] },

  /* ================= INTERIOR  (Drive folder 1R0DbE0_jhxvEFfIBac8AaGoYEYfyCQNg) =================
     Sub-folders "Layout" and "Completed areas" had no progress sheets when this was set up. */
  /* ---- Typical & Towers ---- */
  { disc: 'Flats', name: 'Interior Target Sheet', id: '15WH66qd3e04ojvDhg7DQiWVDOLa9oDvo8LQDpJtQL_U', datesAreDone: true,
    tabs: ['TOWER 3 - VD ASS (1ST-5TH)', 'YUKTI_T03-14TH - 16TH ', 'TOP TO BOTTOM T04', 'DESWAL T05', 'T05-INEXPLUS', 'PRAJAPATI T06', 'TOP TO BOTTOM T06', 'Pentahouses'] },
  { disc: 'Flats', name: 'Sample Flat Progress Report', id: '1rLsyzas_xBXI6jr3SyeZrY-W2NfYvsQHF6Cwt4tVdEc',
    tabs: ['SHARMILEE T01/11 ', 'ASHWANI DUGGAL T01/32', 'ASK-HABITAT T01/41', 'SHARMILEE T02/11', 'ANKITA-T02/12', 'Simran Boparai-T02/22', 'Ankita-T02/171', 'Essentia-T02/181',
           'SUMATI-31', 'Sumati Lift lobby', 'SUMATI-32', 'AMAN AGGARWAL T06/11', 'SHIV DADA T06/32', 'NOOR T06/21'] },
  { disc: 'Lobbies', name: 'Typical Interior - Lobby Reports', id: '1gf9OC1oSFGnoO8UDDfSLCZWdC8YU7cAYyTSMVfh_tjk', datesAreDone: true, towerFromUnit: true,
    tabs: ['UPPER BASEMENT ', 'LOWER BASEMENT ', 'BASEMENT LOBBY', 'TOWER -03', 'TOWER-04', 'TOWER-05', 'TOWER-06'] },
  { disc: 'Staircase', name: 'Staircase', id: '1jfTKnZuGHEetPJeHObtNjhyPXqAETe2zqjnaTT_AJoA',
    tabs: ['Tower - 01', 'Tower - 02', 'Tower - 03', 'Tower - 04', 'Tower - 05', 'Tower - 06'] },

  /* ---- Club ---- */
  { disc: 'Club', name: 'HOI Main List', id: '1DOD7-r75gucqq4lXjUuhUCYrbd9eivn9Ju1Jsj6_SNk', locDefault: 'Club Area', partFromTab: true,
    tabs: ['BOH', 'BASEMENT LOBBIES ', 'Club terrace', 'T01', 'T01_ LOBBY REPORTS', 'T02', 'T02_ LOBBY REPORTS', 'T03-6-13 & 17-23', 'T03_ LOBBY REPORTS', 'T04 & T05 & T06',
           'T05_ LOBBY REPORTS', 'T06_ LOBBY REPORTS', '11100', '7600', 'SPA', 'Club Fire lift lobby', 'Stilt Washroom', '12800 gym area', 'Sports arena Washroom'] },
  { disc: 'Club', name: 'Oval / Entrance / Miniplex', id: '10qd0pK4FfpQikjlMfexk3hgWXs5wwxj6cJMkelpfidE', locDefault: 'Club Area', partFromTab: true,
    tabs: ['OVAL CAFE', 'CLUB ENTRANCE ', 'Miniplex'] }
];
