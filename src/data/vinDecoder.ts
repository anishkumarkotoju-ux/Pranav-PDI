export interface DecodedVinInfo {
  validLength: boolean;
  cleanedVin: string;
  detectedMake: string;
  year: number | null;
  month: string | null;
  monthNote: string;
  plateLocationTip: string;
}

const VIN_YEAR_MAP: Record<string, number> = {
  A: 2010,
  B: 2011,
  C: 2012,
  D: 2013,
  E: 2014,
  F: 2015,
  G: 2016,
  H: 2017,
  J: 2018,
  K: 2019,
  L: 2020,
  M: 2021,
  N: 2022,
  P: 2023,
  R: 2024,
  S: 2025,
  T: 2026,
  V: 2027,
  W: 2028,
  X: 2029,
  Y: 2030,
};

const STANDARD_MONTH_MAP: Record<string, string> = {
  A: 'January',
  B: 'February',
  C: 'March',
  D: 'April',
  E: 'May',
  F: 'June',
  G: 'July',
  H: 'August',
  J: 'September',
  K: 'October',
  L: 'November',
  M: 'December',
};

const MARUTI_MONTH_MAP: Record<string, string> = {
  A: 'January',
  B: 'February',
  C: 'March',
  D: 'April',
  E: 'May',
  F: 'June',
  G: 'July',
  H: 'August',
  J: 'September',
  K: 'October',
  L: 'November',
  M: 'December',
};

export function decodeIndianVin(rawVin: string, manufacturerHint = ''): DecodedVinInfo {
  const cleaned = rawVin.trim().toUpperCase().replace(/\s+/g, '');
  const core17 = cleaned.replace(/[^A-Z0-9]/g, '').slice(0, 17);
  const wmi = core17.slice(0, 3);
  const hint = manufacturerHint.toLowerCase();

  let detectedMake = manufacturerHint || 'Indian Passenger Vehicle';
  let plateLocationTip =
    'Check the driver B-pillar sticker, under the driver seat carpet flap, or engine firewall cowl.';

  if (wmi.startsWith('MA3') || hint.includes('maruti')) {
    detectedMake = 'Maruti Suzuki';
    plateLocationTip =
      'Check the metal plate inside the engine bay firewall or under the bonnet cowl (21 characters with * month/year suffix).';
  } else if (wmi.startsWith('MAL') || hint.includes('hyundai')) {
    detectedMake = 'Hyundai';
    plateLocationTip =
      'Check under the driver seat carpet flap or passenger B-pillar sticker (19th character after * indicates month).';
  } else if (wmi.startsWith('MAT') || hint.includes('tata')) {
    detectedMake = 'Tata Motors';
    plateLocationTip =
      'Check the left windscreen lower corner, driver B-pillar, or under the co-driver seat.';
  } else if (wmi.startsWith('MA1') || hint.includes('mahindra')) {
    detectedMake = 'Mahindra';
    plateLocationTip =
      'Check the driver-side B-pillar plate, front fender inner apron, or lower windscreen glass cutout.';
  } else if (wmi.startsWith('MZB') || hint.includes('kia')) {
    detectedMake = 'Kia';
    plateLocationTip =
      'Check under the driver seat carpet cutout or B-pillar plate (19th character shows manufacturing month).';
  } else if (wmi.startsWith('MBJ') || hint.includes('toyota')) {
    detectedMake = 'Toyota';
    plateLocationTip =
      'Check the driver B-pillar label or under the front passenger seat (Form 22 lists exact month/year).';
  } else if (wmi.startsWith('MAK') || hint.includes('honda')) {
    detectedMake = 'Honda';
    plateLocationTip =
      'Check the lower windscreen corner or engine bay bulkhead plate (9th character indicates month).';
  } else if (wmi.startsWith('MEX') || wmi.startsWith('TMB') || hint.includes('skoda') || hint.includes('volkswagen')) {
    detectedMake = hint.includes('skoda') ? 'Skoda' : 'Volkswagen';
    plateLocationTip =
      'Check the lower right corner of the front windscreen or the driver B-pillar compliance sticker.';
  } else if (wmi.startsWith('MZ7') || hint.includes('mg')) {
    detectedMake = 'MG Motor';
    plateLocationTip =
      'Check the passenger-side B-pillar label or under the front seat crossmember.';
  }

  const yearChar = core17.length >= 10 ? core17[9] : '';
  const year = VIN_YEAR_MAP[yearChar] ?? null;

  let month: string | null = null;
  let monthNote = 'Match exact manufacturing month & year against Form 22 before paying.';

  if (core17.length >= 17) {
    if (detectedMake === 'Maruti Suzuki') {
      // Maruti uses characters 20 & 21 on the stamped plate for month & year
      const alphanum = cleaned.replace(/[^A-Z0-9]/g, '');
      if (alphanum.length >= 21) {
        const mChar = alphanum[19];
        const yChar = alphanum[20];
        month = MARUTI_MONTH_MAP[mChar] || null;
        const mYear = VIN_YEAR_MAP[yChar];
        monthNote = month
          ? `Decoded from 20th/21st chassis characters${mYear ? ` (Year code ${yChar} = ${mYear})` : ''}.`
          : 'Check the 20th and 21st stamped characters on the engine bay plate for Maruti month/year.';
      } else {
        monthNote =
          'Maruti Suzuki prints the manufacturing month as the 20th character on the engine bay plate (beyond the 17-digit RC VIN).';
      }
    } else if (detectedMake === 'Hyundai' || detectedMake === 'Kia') {
      const alphanum = cleaned.replace(/[^A-Z0-9]/g, '');
      if (alphanum.length >= 19) {
        const mChar = alphanum[18];
        month = STANDARD_MONTH_MAP[mChar] || null;
        monthNote = month
          ? `Decoded from 19th stamped character (${mChar}).`
          : 'Check the 19th character stamped after the asterisk (*) under the driver seat for the exact month.';
      } else {
        monthNote =
          `${detectedMake} stamps the manufacturing month as the 19th character after "*" under the driver seat.`;
      }
    } else if (detectedMake === 'Tata Motors' || detectedMake === 'Mahindra') {
      const mChar = core17[11];
      month = STANDARD_MONTH_MAP[mChar] || null;
      monthNote = month
        ? `Decoded from 12th character (${mChar}) on the ${detectedMake} VIN.`
        : `Verify the 12th character of the ${detectedMake} VIN on Form 22.`;
    } else if (detectedMake === 'Honda') {
      const mChar = core17[8];
      month = STANDARD_MONTH_MAP[mChar] || null;
      monthNote = month
        ? `Decoded from 9th character (${mChar}) on the Honda VIN.`
        : 'Verify the 9th character on the chassis plate for Honda manufacturing month.';
    } else if (detectedMake === 'Skoda' || detectedMake === 'Volkswagen') {
      const mChar = core17[5];
      month = STANDARD_MONTH_MAP[mChar] || null;
      monthNote = month
        ? `Decoded from 6th character (${mChar}) on the Skoda/VW VIN.`
        : 'Verify the 6th character on the VIN and the B-pillar manufacturing label.';
    }
  }

  return {
    validLength: core17.length >= 17,
    cleanedVin: cleaned,
    detectedMake,
    year,
    month,
    monthNote,
    plateLocationTip,
  };
}
