/**
 * Who runs the site, shown on the legal pages. Read from the environment, never
 * from code: this repository is public and these are a private person's details.
 */
const value = (raw: string | undefined) => raw?.trim() || null;

export const OPERATOR = {
  name: value(process.env.OPERATOR_NAME),
  address: value(process.env.OPERATOR_ADDRESS),
  email: value(process.env.CONTACT_EMAIL),
};
