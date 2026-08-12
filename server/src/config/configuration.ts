/* eslint-disable prettier/prettier */
export default () => ({
  port: parseInt(process.env.PORT ?? '3000', 10),
  database: {
    url: process.env.DATABASE_URL,
  },
  jwt: {
    secret: process.env.JWT_SECRET ?? 'change-me-in-env',
    expiresIn: process.env.JWT_EXPIRES_IN ?? '8h',
  },
  audit: {
    hashSecret: process.env.AUDIT_HASH_SECRET ?? 'change-me-in-env',
  },
});
