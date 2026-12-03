export interface LifeRecord {
  id: number;
  country: string;
  year: number;
  status: 'Developed' | 'Developing';
  lifeExpectancy: number | null;
  adultMortality: number | null;
  alcohol: number | null;
  bmi: number | null;
  polio: number | null;
  totalExpenditure: number | null;
  gdp: number | null;
  population: number | null;
  incomeComposition: number | null;
  schooling: number | null;
  measles: number;
}

export type FeatureKey =
  | 'statusNum'
  | 'adultMortality'
  | 'alcohol'
  | 'bmi'
  | 'polio'
  | 'totalExpenditure'
  | 'gdp'
  | 'population'
  | 'incomeComposition'
  | 'schooling';

export interface FeatureMeta {
  key: FeatureKey;
  colName: string;
  labelKo: string;
  unit: string;
  description: string;
}

export const FEATURE_METAS: FeatureMeta[] = [
  {
    key: 'schooling',
    colName: 'Schooling',
    labelKo: '교육 연수',
    unit: '년',
    description: '평균 교육 기간(년) — 기대 수명과 가장 높은 양의 상관관계 중 하나',
  },
  {
    key: 'incomeComposition',
    colName: 'Income composition of resources',
    labelKo: '소득 자원 지수',
    unit: '0~1',
    description: '인간개발지수(HDI) 기반 소득 자원 구성 비율(0~1)',
  },
  {
    key: 'adultMortality',
    colName: 'Adult Mortality',
    labelKo: '성인 사망률',
    unit: '명/천명',
    description: '15~60세 성인 1,000명당 사망 확률 — 기대 수명과 강한 음의 상관관계',
  },
  {
    key: 'statusNum',
    colName: 'Status',
    labelKo: '국가 발전 수준',
    unit: '0/1',
    description: '범주형 데이터 인코딩 결과 (Developing: 0, Developed: 1)',
  },
  {
    key: 'bmi',
    colName: 'BMI',
    labelKo: '평균 체질량지수',
    unit: 'kg/m²',
    description: '전체 인구의 평균 체질량지수(영양 상태 지표)',
  },
  {
    key: 'polio',
    colName: 'Polio',
    labelKo: '소아마비 접종률',
    unit: '%',
    description: '만 1세 아동의 소아마비 예방접종률(%)',
  },
  {
    key: 'gdp',
    colName: 'GDP',
    labelKo: '1인당 GDP',
    unit: 'USD',
    description: '국가 1인당 국내총생산(달러)',
  },
  {
    key: 'alcohol',
    colName: 'Alcohol',
    labelKo: '알코올 소비량',
    unit: 'L',
    description: '15세 이상 1인당 연간 순수 알코올 소비량(리터)',
  },
  {
    key: 'totalExpenditure',
    colName: 'Total expenditure',
    labelKo: '보건 지출 비율',
    unit: '%',
    description: '정부 총지출 대비 보건 예산 비율(%) — 상관관계 낮음',
  },
  {
    key: 'population',
    colName: 'Population',
    labelKo: '인구수',
    unit: '백만명',
    description: '국가 총인구(백만 명 단위) — 기대 수명과 상관관계 매우 낮음',
  },
];

/**
 * Representative WHO Life Expectancy educational sample (54 rows).
 * Preserves authentic WHO statistical patterns, realistic missing values (NaN) for dropna() simulation,
 * and textbook Schooling=0 outliers (p.200) so students can experiment directly in the browser.
 */
export const RAW_LIFE_DATA: LifeRecord[] = [
  // Developed nations
  { id: 1, country: 'Japan', year: 2015, status: 'Developed', lifeExpectancy: 83.7, adultMortality: 55, alcohol: 7.2, bmi: 29.0, polio: 99, totalExpenditure: 10.2, gdp: 34474, population: 127.1, incomeComposition: 0.902, schooling: 15.3, measles: 35 },
  { id: 2, country: 'Switzerland', year: 2015, status: 'Developed', lifeExpectancy: 83.4, adultMortality: 49, alcohol: 9.6, bmi: 57.4, polio: 97, totalExpenditure: 11.7, gdp: 80999, population: 8.3, incomeComposition: 0.938, schooling: 16.0, measles: 35 },
  { id: 3, country: 'Republic of Korea', year: 2015, status: 'Developed', lifeExpectancy: 82.3, adultMortality: 64, alcohol: 9.8, bmi: 31.7, polio: 98, totalExpenditure: 7.4, gdp: 27222, population: 51.0, incomeComposition: 0.899, schooling: 16.6, measles: 7 },
  { id: 4, country: 'Australia', year: 2015, status: 'Developed', lifeExpectancy: 82.8, adultMortality: 59, alcohol: 9.7, bmi: 66.6, polio: 93, totalExpenditure: 9.4, gdp: 56554, population: 23.8, incomeComposition: 0.937, schooling: 20.4, measles: 74 },
  { id: 5, country: 'Spain', year: 2015, status: 'Developed', lifeExpectancy: 82.8, adultMortality: 56, alcohol: 9.3, bmi: 66.6, polio: 97, totalExpenditure: 9.0, gdp: 25684, population: 46.4, incomeComposition: 0.882, schooling: 17.7, measles: 115 },
  { id: 6, country: 'Italy', year: 2015, status: 'Developed', lifeExpectancy: 82.7, adultMortality: 56, alcohol: 7.5, bmi: 63.6, polio: 93, totalExpenditure: 9.2, gdp: 30495, population: 60.7, incomeComposition: 0.881, schooling: 16.3, measles: 256 },
  { id: 7, country: 'Sweden', year: 2015, status: 'Developed', lifeExpectancy: 82.4, adultMortality: 53, alcohol: 7.3, bmi: 59.5, polio: 98, totalExpenditure: 11.9, gdp: 50585, population: 9.8, incomeComposition: 0.909, schooling: 15.9, measles: 22 },
  { id: 8, country: 'France', year: 2015, status: 'Developed', lifeExpectancy: 82.4, adultMortality: 78, alcohol: 11.5, bmi: 62.5, polio: 98, totalExpenditure: 11.5, gdp: 36526, population: 66.6, incomeComposition: 0.894, schooling: 16.3, measles: 364 },
  { id: 9, country: 'Canada', year: 2014, status: 'Developed', lifeExpectancy: 82.0, adultMortality: 65, alcohol: 8.1, bmi: 66.4, polio: 91, totalExpenditure: 10.4, gdp: 50440, population: 35.5, incomeComposition: 0.912, schooling: 15.9, measles: 418 },
  { id: 10, country: 'Norway', year: 2015, status: 'Developed', lifeExpectancy: 81.8, adultMortality: 59, alcohol: 6.0, bmi: 61.2, polio: 95, totalExpenditure: 9.7, gdp: 74550, population: 5.2, incomeComposition: 0.948, schooling: 17.7, measles: 14 },
  { id: 11, country: 'Netherlands', year: 2015, status: 'Developed', lifeExpectancy: 81.9, adultMortality: 57, alcohol: 8.2, bmi: 62.1, polio: 95, totalExpenditure: 10.9, gdp: 44292, population: 16.9, incomeComposition: 0.923, schooling: 18.1, measles: 7 },
  { id: 12, country: 'New Zealand', year: 2015, status: 'Developed', lifeExpectancy: 81.6, adultMortality: 66, alcohol: 9.2, bmi: 67.5, polio: 92, totalExpenditure: 11.0, gdp: 38201, population: 4.6, incomeComposition: 0.913, schooling: 19.2, measles: 10 },
  { id: 13, country: 'United Kingdom', year: 2015, status: 'Developed', lifeExpectancy: 81.2, adultMortality: 69, alcohol: 10.6, bmi: 66.6, polio: 96, totalExpenditure: 9.1, gdp: 44305, population: 65.1, incomeComposition: 0.908, schooling: 16.3, measles: 91 },
  { id: 14, country: 'Germany', year: 2015, status: 'Developed', lifeExpectancy: 81.0, adultMortality: 68, alcohol: 11.0, bmi: 62.3, polio: 94, totalExpenditure: 11.3, gdp: 41176, population: 81.7, incomeComposition: 0.924, schooling: 17.1, measles: 2464 },
  { id: 15, country: 'Austria', year: 2015, status: 'Developed', lifeExpectancy: 81.5, adultMortality: 65, alcohol: 11.8, bmi: 57.6, polio: 93, totalExpenditure: 11.2, gdp: 43665, population: 8.6, incomeComposition: 0.892, schooling: 15.9, measles: 309 },
  { id: 16, country: 'Belgium', year: 2015, status: 'Developed', lifeExpectancy: 81.1, adultMortality: 74, alcohol: 12.6, bmi: 63.7, polio: 99, totalExpenditure: 10.6, gdp: 40441, population: 11.3, incomeComposition: 0.895, schooling: 16.6, measles: 47 },
  { id: 17, country: 'United States', year: 2015, status: 'Developed', lifeExpectancy: 79.3, adultMortality: 106, alcohol: 8.8, bmi: 69.6, polio: 93, totalExpenditure: 17.1, gdp: 56443, population: 321.4, incomeComposition: 0.918, schooling: 16.5, measles: 188 },
  { id: 18, country: 'Czechia', year: 2015, status: 'Developed', lifeExpectancy: 78.8, adultMortality: 86, alcohol: 12.7, bmi: 66.1, polio: 97, totalExpenditure: 7.4, gdp: 17548, population: 10.5, incomeComposition: 0.875, schooling: 16.8, measles: 9 },
  { id: 19, country: 'Poland', year: 2015, status: 'Developed', lifeExpectancy: 77.5, adultMortality: 117, alcohol: 10.7, bmi: 61.7, polio: 92, totalExpenditure: 6.4, gdp: 12565, population: 38.0, incomeComposition: 0.852, schooling: 16.4, measles: 48 },
  { id: 20, country: 'Hungary', year: 2015, status: 'Developed', lifeExpectancy: 75.8, adultMortality: 134, alcohol: 10.9, bmi: 65.1, polio: 99, totalExpenditure: 7.4, gdp: 12365, population: 9.8, incomeComposition: 0.834, schooling: 15.6, measles: 0 },
  { id: 21, country: 'Latvia', year: 2015, status: 'Developed', lifeExpectancy: 74.6, adultMortality: 154, alcohol: 10.5, bmi: 60.4, polio: 95, totalExpenditure: 5.9, gdp: 13664, population: 1.9, incomeComposition: 0.828, schooling: 16.0, measles: 0 },
  { id: 22, country: 'Bulgaria', year: 2015, status: 'Developed', lifeExpectancy: 74.5, adultMortality: 137, alcohol: 11.4, bmi: 65.7, polio: 91, totalExpenditure: 8.4, gdp: 6993, population: 7.2, incomeComposition: 0.792, schooling: 15.0, measles: 0 },
  // Developing nations (Upper & Middle)
  { id: 23, country: 'Chile', year: 2015, status: 'Developing', lifeExpectancy: 80.5, adultMortality: 82, alcohol: 7.2, bmi: 63.8, polio: 96, totalExpenditure: 7.8, gdp: 13653, population: 17.8, incomeComposition: 0.845, schooling: 16.3, measles: 9 },
  { id: 24, country: 'Costa Rica', year: 2015, status: 'Developing', lifeExpectancy: 79.6, adultMortality: 95, alcohol: 3.4, bmi: 60.5, polio: 92, totalExpenditure: 9.3, gdp: 11406, population: 4.8, incomeComposition: 0.775, schooling: 14.2, measles: 0 },
  { id: 25, country: 'Uruguay', year: 2015, status: 'Developing', lifeExpectancy: 77.0, adultMortality: 116, alcohol: 6.0, bmi: 64.0, polio: 95, totalExpenditure: 8.6, gdp: 15524, population: 3.4, incomeComposition: 0.794, schooling: 15.5, measles: 0 },
  { id: 26, country: 'Mexico', year: 2015, status: 'Developing', lifeExpectancy: 76.7, adultMortality: 122, alcohol: 5.3, bmi: 63.5, polio: 87, totalExpenditure: 6.3, gdp: 9143, population: 125.9, incomeComposition: 0.758, schooling: 13.3, measles: 0 },
  { id: 27, country: 'China', year: 2015, status: 'Developing', lifeExpectancy: 76.1, adultMortality: 85, alcohol: 5.8, bmi: 32.9, polio: 99, totalExpenditure: 5.5, gdp: 8069, population: 1371.2, incomeComposition: 0.734, schooling: 13.5, measles: 42361 },
  { id: 28, country: 'Vietnam', year: 2015, status: 'Developing', lifeExpectancy: 76.0, adultMortality: 127, alcohol: 4.1, bmi: 17.5, polio: 97, totalExpenditure: 7.1, gdp: 2085, population: 92.7, incomeComposition: 0.678, schooling: 12.6, measles: 1190 },
  { id: 29, country: 'Turkey', year: 2015, status: 'Developing', lifeExpectancy: 75.8, adultMortality: 106, alcohol: 1.4, bmi: 66.1, polio: 97, totalExpenditure: 5.4, gdp: 10979, population: 78.3, incomeComposition: 0.764, schooling: 14.6, measles: 342 },
  { id: 30, country: 'Argentina', year: 2015, status: 'Developing', lifeExpectancy: 76.3, adultMortality: 116, alcohol: 7.9, bmi: 62.8, polio: 93, totalExpenditure: 4.8, gdp: 13467, population: 43.4, incomeComposition: 0.826, schooling: 17.3, measles: 0 },
  { id: 31, country: 'Brazil', year: 2015, status: 'Developing', lifeExpectancy: 75.0, adultMortality: 142, alcohol: 7.3, bmi: 56.1, polio: 98, totalExpenditure: 8.3, gdp: 8757, population: 205.9, incomeComposition: 0.754, schooling: 15.2, measles: 214 },
  { id: 32, country: 'Thailand', year: 2015, status: 'Developing', lifeExpectancy: 74.9, adultMortality: 148, alcohol: 6.4, bmi: 33.6, polio: 99, totalExpenditure: 4.1, gdp: 5814, population: 68.7, incomeComposition: 0.738, schooling: 13.6, measles: 170 },
  { id: 33, country: 'Malaysia', year: 2015, status: 'Developing', lifeExpectancy: 75.0, adultMortality: 123, alcohol: 0.5, bmi: 41.0, polio: 99, totalExpenditure: 4.2, gdp: 9643, population: 30.7, incomeComposition: 0.787, schooling: 13.1, measles: 1318 },
  { id: 34, country: 'Peru', year: 2015, status: 'Developing', lifeExpectancy: 75.5, adultMortality: 123, alcohol: 5.0, bmi: 55.6, polio: 88, totalExpenditure: 5.5, gdp: 6030, population: 31.4, incomeComposition: 0.737, schooling: 13.4, measles: 4 },
  { id: 35, country: 'Colombia', year: 2015, status: 'Developing', lifeExpectancy: 74.8, adultMortality: 143, alcohol: 4.4, bmi: 57.9, polio: 91, totalExpenditure: 7.2, gdp: 6044, population: 48.2, incomeComposition: 0.724, schooling: 13.6, measles: 1 },
  { id: 36, country: 'Morocco', year: 2015, status: 'Developing', lifeExpectancy: 74.3, adultMortality: 95, alcohol: 0.4, bmi: 58.5, polio: 99, totalExpenditure: 5.9, gdp: 2847, population: 34.8, incomeComposition: 0.645, schooling: 12.1, measles: 17 },
  { id: 37, country: 'Egypt', year: 2015, status: 'Developing', lifeExpectancy: 70.9, adultMortality: 159, alcohol: 0.2, bmi: 61.1, polio: 93, totalExpenditure: 5.6, gdp: 3547, population: 93.8, incomeComposition: 0.688, schooling: 13.1, measles: 5432 },
  { id: 38, country: 'Indonesia', year: 2015, status: 'Developing', lifeExpectancy: 69.1, adultMortality: 176, alcohol: 0.1, bmi: 27.4, polio: 80, totalExpenditure: 2.9, gdp: 3336, population: 258.2, incomeComposition: 0.686, schooling: 12.9, measles: 15099 },
  { id: 39, country: 'Philippines', year: 2015, status: 'Developing', lifeExpectancy: 68.5, adultMortality: 211, alcohol: 4.5, bmi: 25.4, polio: 79, totalExpenditure: 4.7, gdp: 2878, population: 101.7, incomeComposition: 0.679, schooling: 11.7, measles: 619 },
  { id: 40, country: 'India', year: 2015, status: 'Developing', lifeExpectancy: 68.3, adultMortality: 181, alcohol: 3.1, bmi: 18.7, polio: 86, totalExpenditure: 4.7, gdp: 1613, population: 1310.2, incomeComposition: 0.615, schooling: 11.6, measles: 90387 },
  { id: 41, country: 'Nepal', year: 2015, status: 'Developing', lifeExpectancy: 69.2, adultMortality: 165, alcohol: 0.3, bmi: 19.1, polio: 90, totalExpenditure: 5.8, gdp: 743, population: 28.7, incomeComposition: 0.555, schooling: 12.2, measles: 1002 },
  { id: 42, country: 'Bangladesh', year: 2015, status: 'Developing', lifeExpectancy: 71.8, adultMortality: 129, alcohol: 0.01, bmi: 18.3, polio: 97, totalExpenditure: 2.8, gdp: 1210, population: 161.2, incomeComposition: 0.575, schooling: 10.2, measles: 240 },
  { id: 43, country: 'Pakistan', year: 2015, status: 'Developing', lifeExpectancy: 66.4, adultMortality: 161, alcohol: 0.04, bmi: 25.4, polio: 72, totalExpenditure: 2.6, gdp: 1431, population: 189.4, incomeComposition: 0.548, schooling: 8.1, measles: 386 },
  { id: 44, country: 'Kenya', year: 2015, status: 'Developing', lifeExpectancy: 63.4, adultMortality: 249, alcohol: 1.8, bmi: 22.0, polio: 83, totalExpenditure: 5.7, gdp: 1349, population: 47.2, incomeComposition: 0.550, schooling: 11.1, measles: 95 },
  { id: 45, country: 'South Africa', year: 2015, status: 'Developing', lifeExpectancy: 62.9, adultMortality: 328, alcohol: 7.4, bmi: 51.1, polio: 75, totalExpenditure: 8.8, gdp: 5769, population: 55.3, incomeComposition: 0.665, schooling: 13.0, measles: 17 },
  { id: 46, country: 'Ghana', year: 2015, status: 'Developing', lifeExpectancy: 62.4, adultMortality: 249, alcohol: 1.7, bmi: 28.6, polio: 88, totalExpenditure: 3.6, gdp: 1361, population: 27.6, incomeComposition: 0.575, schooling: 11.4, measles: 23 },
  { id: 47, country: 'Ethiopia', year: 2015, status: 'Developing', lifeExpectancy: 64.8, adultMortality: 225, alcohol: 1.1, bmi: 17.6, polio: 75, totalExpenditure: 4.9, gdp: 645, population: 99.9, incomeComposition: 0.441, schooling: 8.4, measles: 17745 },
  { id: 48, country: 'Afghanistan', year: 2015, status: 'Developing', lifeExpectancy: 65.0, adultMortality: 263, alcohol: 0.01, bmi: 19.1, polio: 6, totalExpenditure: 8.2, gdp: 584, population: 33.7, incomeComposition: 0.479, schooling: 10.1, measles: 1154 },
  { id: 49, country: 'Nigeria', year: 2015, status: 'Developing', lifeExpectancy: 54.5, adultMortality: 344, alcohol: 8.6, bmi: 25.4, polio: 49, totalExpenditure: 3.7, gdp: 2655, population: 181.2, incomeComposition: 0.525, schooling: 10.0, measles: 12423 },
  { id: 50, country: 'Chad', year: 2015, status: 'Developing', lifeExpectancy: 53.1, adultMortality: 356, alcohol: 0.4, bmi: 19.1, polio: 52, totalExpenditure: 3.6, gdp: 777, population: 14.0, incomeComposition: 0.394, schooling: 7.3, measles: 418 },
  { id: 51, country: 'Sierra Leone', year: 2015, status: 'Developing', lifeExpectancy: 51.0, adultMortality: 413, alcohol: 3.8, bmi: 24.4, polio: 86, totalExpenditure: 11.1, gdp: 587, population: 7.2, incomeComposition: 0.431, schooling: 9.5, measles: 607 },
  // Textbook p.200 Outlier case (Schooling = 0 in WHO raw dataset)
  { id: 52, country: 'Somalia (Outlier)', year: 2014, status: 'Developing', lifeExpectancy: 54.7, adultMortality: 316, alcohol: 0.01, bmi: 23.1, polio: 47, totalExpenditure: 3.1, gdp: 410, population: 13.5, incomeComposition: 0.285, schooling: 0.0, measles: 10278 },
  { id: 53, country: 'South Sudan (Outlier)', year: 2014, status: 'Developing', lifeExpectancy: 56.6, adultMortality: 337, alcohol: 0.1, bmi: 22.8, polio: 44, totalExpenditure: 2.7, gdp: 1151, population: 11.5, incomeComposition: 0.421, schooling: 0.0, measles: 315 },
  // Rows containing realistic Missing Values (NaN) for Step 3 dropna() interactive lab
  { id: 54, country: 'Tuvalu', year: 2013, status: 'Developing', lifeExpectancy: null, adultMortality: null, alcohol: 0.01, bmi: 79.3, polio: 9, totalExpenditure: 16.6, gdp: 3542, population: null, incomeComposition: 0.0, schooling: 0.0, measles: 0 },
  { id: 55, country: 'Monaco', year: 2013, status: 'Developing', lifeExpectancy: null, adultMortality: null, alcohol: null, bmi: null, polio: 99, totalExpenditure: 4.3, gdp: null, population: null, incomeComposition: null, schooling: null, measles: 0 },
  { id: 56, country: 'Congo (Dem. Rep.)', year: 2015, status: 'Developing', lifeExpectancy: 59.8, adultMortality: 258, alcohol: null, bmi: 19.8, polio: 78, totalExpenditure: null, gdp: 456, population: 76.2, incomeComposition: 0.433, schooling: 9.8, measles: 5020 },
  { id: 57, country: 'Iceland', year: 2015, status: 'Developed', lifeExpectancy: 82.7, adultMortality: 49, alcohol: 7.5, bmi: 61.0, polio: 92, totalExpenditure: null, gdp: 50732, population: null, incomeComposition: 0.919, schooling: 19.0, measles: 0 },
  { id: 58, country: 'Syria', year: 2015, status: 'Developing', lifeExpectancy: 64.5, adultMortality: 293, alcohol: null, bmi: 56.7, polio: 41, totalExpenditure: null, gdp: null, population: 18.7, incomeComposition: 0.553, schooling: 9.0, measles: 45 },
  { id: 59, country: 'Cuba', year: 2015, status: 'Developing', lifeExpectancy: 79.1, adultMortality: 92, alcohol: 4.4, bmi: 61.4, polio: 99, totalExpenditure: 11.1, gdp: null, population: 11.4, incomeComposition: 0.773, schooling: 13.9, measles: 0 },
  { id: 60, country: 'Yemen', year: 2015, status: 'Developing', lifeExpectancy: 65.7, adultMortality: 224, alcohol: null, bmi: 41.3, polio: 63, totalExpenditure: null, gdp: null, population: null, incomeComposition: 0.499, schooling: 9.0, measles: 468 },
];

export interface CleanLifeRecord {
  id: number;
  country: string;
  year: number;
  status: 'Developed' | 'Developing';
  statusNum: number;
  lifeExpectancy: number;
  adultMortality: number;
  alcohol: number;
  bmi: number;
  polio: number;
  totalExpenditure: number;
  gdp: number;
  population: number;
  incomeComposition: number;
  schooling: number;
  measles: number;
}

export function hasMissingValue(r: LifeRecord): boolean {
  return (
    r.lifeExpectancy === null ||
    r.adultMortality === null ||
    r.alcohol === null ||
    r.bmi === null ||
    r.polio === null ||
    r.totalExpenditure === null ||
    r.gdp === null ||
    r.population === null ||
    r.incomeComposition === null ||
    r.schooling === null
  );
}

export function getCleanLifeData(): CleanLifeRecord[] {
  return RAW_LIFE_DATA.filter((r) => !hasMissingValue(r)).map((r) => ({
    id: r.id,
    country: r.country,
    year: r.year,
    status: r.status,
    statusNum: r.status === 'Developed' ? 1 : 0,
    lifeExpectancy: r.lifeExpectancy as number,
    adultMortality: r.adultMortality as number,
    alcohol: r.alcohol as number,
    bmi: r.bmi as number,
    polio: r.polio as number,
    totalExpenditure: r.totalExpenditure as number,
    gdp: r.gdp as number,
    population: r.population as number,
    incomeComposition: r.incomeComposition as number,
    schooling: r.schooling as number,
    measles: r.measles,
  }));
}

export function getMissingCounts(): Record<string, number> {
  const keys: (keyof LifeRecord)[] = [
    'lifeExpectancy',
    'adultMortality',
    'alcohol',
    'bmi',
    'polio',
    'totalExpenditure',
    'gdp',
    'population',
    'incomeComposition',
    'schooling',
  ];
  const counts: Record<string, number> = {};
  for (const k of keys) {
    counts[k] = RAW_LIFE_DATA.filter((r) => r[k] === null).length;
  }
  return counts;
}

export function pearsonCorrelation(xs: number[], ys: number[]): number {
  const n = xs.length;
  if (n < 2) return 0;
  const meanX = xs.reduce((a, b) => a + b, 0) / n;
  const meanY = ys.reduce((a, b) => a + b, 0) / n;
  let num = 0;
  let denX = 0;
  let denY = 0;
  for (let i = 0; i < n; i++) {
    const dx = xs[i] - meanX;
    const dy = ys[i] - meanY;
    num += dx * dy;
    denX += dx * dx;
    denY += dy * dy;
  }
  const den = Math.sqrt(denX * denY);
  return den === 0 ? 0 : num / den;
}

// Deterministic pseudo-random generator (mimics sklearn random_state=96)
function mulberry32(seed: number) {
  let a = seed;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export interface RegressionResult {
  intercept: number;
  coefficients: Record<FeatureKey, number>;
  r2Train: number;
  r2Test: number;
  maeTest: number;
  trainCount: number;
  testCount: number;
  testPredictions: {
    country: string;
    status: 'Developed' | 'Developing';
    actual: number;
    predicted: number;
    error: number;
  }[];
}

// Solve linear system A * x = b using Gaussian elimination with partial pivoting (+ tiny ridge for numerical stability)
function solveLinearSystem(A: number[][], b: number[]): number[] {
  const n = b.length;
  const M = A.map((row, i) => [...row, b[i]]);

  for (let col = 0; col < n; col++) {
    let maxRow = col;
    for (let row = col + 1; row < n; row++) {
      if (Math.abs(M[row][col]) > Math.abs(M[maxRow][col])) {
        maxRow = row;
      }
    }
    [M[col], M[maxRow]] = [M[maxRow], M[col]];
    const pivot = M[col][col];
    if (Math.abs(pivot) < 1e-12) continue;
    for (let j = col; j <= n; j++) {
      M[col][j] /= pivot;
    }
    for (let row = 0; row < n; row++) {
      if (row !== col) {
        const factor = M[row][col];
        for (let j = col; j <= n; j++) {
          M[row][j] -= factor * M[col][j];
        }
      }
    }
  }
  return M.map((row) => row[n]);
}

function calcR2(actual: number[], predicted: number[]): number {
  const mean = actual.reduce((a, b) => a + b, 0) / actual.length;
  let ssRes = 0;
  let ssTot = 0;
  for (let i = 0; i < actual.length; i++) {
    ssRes += (actual[i] - predicted[i]) ** 2;
    ssTot += (actual[i] - mean) ** 2;
  }
  return ssTot === 0 ? 0 : 1 - ssRes / ssTot;
}

export function runLinearRegression(
  data: CleanLifeRecord[],
  selectedFeatures: FeatureKey[],
  testSize: number,
  randomState = 96
): RegressionResult {
  const features = selectedFeatures.length > 0 ? selectedFeatures : (['schooling'] as FeatureKey[]);
  const rng = mulberry32(randomState);
  const shuffled = [...data]
    .map((item) => ({ item, sortKey: rng() }))
    .sort((a, b) => a.sortKey - b.sortKey)
    .map((x) => x.item);

  const testCount = Math.max(4, Math.round(shuffled.length * testSize));
  const testSet = shuffled.slice(0, testCount);
  const trainSet = shuffled.slice(testCount);

  // Standardize features for numerical stability, then unscale weights back to original units
  const means = features.map(
    (f) => trainSet.reduce((acc, r) => acc + r[f], 0) / trainSet.length
  );
  const stds = features.map((f, idx) => {
    const variance =
      trainSet.reduce((acc, r) => acc + (r[f] - means[idx]) ** 2, 0) / trainSet.length;
    return Math.sqrt(variance) || 1;
  });

  const p = features.length + 1; // +1 for intercept
  const XTX: number[][] = Array.from({ length: p }, () => Array(p).fill(0));
  const XTy: number[] = Array(p).fill(0);

  for (const row of trainSet) {
    const x = [1, ...features.map((f, idx) => (row[f] - means[idx]) / stds[idx])];
    const y = row.lifeExpectancy;
    for (let i = 0; i < p; i++) {
      XTy[i] += x[i] * y;
      for (let j = 0; j < p; j++) {
        XTX[i][j] += x[i] * x[j];
      }
    }
  }
  // Tiny L2 stabilization for collinear columns
  for (let i = 1; i < p; i++) {
    XTX[i][i] += 1e-4;
  }

  const betaScaled = solveLinearSystem(XTX, XTy);

  // Convert back to original units
  const coefficients = {} as Record<FeatureKey, number>;
  let intercept = betaScaled[0];
  features.forEach((f, idx) => {
    const w = betaScaled[idx + 1] / stds[idx];
    coefficients[f] = w;
    intercept -= w * means[idx];
  });

  const predictRow = (r: CleanLifeRecord) => {
    let pred = intercept;
    for (const f of features) {
      pred += coefficients[f] * r[f];
    }
    return pred;
  };

  const trainActual = trainSet.map((r) => r.lifeExpectancy);
  const trainPred = trainSet.map(predictRow);
  const testActual = testSet.map((r) => r.lifeExpectancy);
  const testPred = testSet.map(predictRow);

  const maeTest =
    testActual.reduce((acc, y, i) => acc + Math.abs(y - testPred[i]), 0) / testActual.length;

  return {
    intercept,
    coefficients,
    r2Train: calcR2(trainActual, trainPred),
    r2Test: calcR2(testActual, testPred),
    maeTest,
    trainCount: trainSet.length,
    testCount: testSet.length,
    testPredictions: testSet.map((r, i) => ({
      country: r.country,
      status: r.status,
      actual: r.lifeExpectancy,
      predicted: Number(testPred[i].toFixed(1)),
      error: Number((testPred[i] - r.lifeExpectancy).toFixed(1)),
    })),
  };
}
