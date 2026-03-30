const DEFAULT_APP_NAME = 'ระบบรายงานการปฏิบัติงาน อุทยานแห่งชาติเอราวัณ';

export function getAppName() {
  return process.env.NEXT_PUBLIC_APP_NAME || DEFAULT_APP_NAME;
}

export function getGasWebAppUrl() {
  const value = process.env.GAS_WEB_APP_URL;

  if (!value) {
    throw new Error('Missing GAS_WEB_APP_URL environment variable');
  }

  return value;
}
