import winston from "winston";
import { env } from "./env";

const devFormat = winston.format.printf(
  ({ timestamp, level, message, stack }) => {
    // အကယ်၍ Error Stack Trace ပါလာပါက ၎င်းအား အောက်လိုင်းတွင် လှပစွာ ခွဲပြရန်
    const logMessage = stack ? `${message}\n❌ Stack: ${stack}` : message;
    return `[${timestamp}] [${level}]: ${logMessage}`;
  },
);

export const logger = winston.createLogger({
  level: env.NODE_ENV === "production" ? "info" : "debug",
  format: winston.format.combine(
    winston.format.timestamp({ format: "YYYY-MM-DD HH:mm:ss" }),
    winston.format.errors({ stack: true }),
    winston.format.splat(),
    winston.format.json(),
  ),
  defaultMeta: { service: "api-server" },
  transports: [
    new winston.transports.Console({
      format: winston.format.combine(
        winston.format.colorize({ all: true }),
        devFormat,
        // winston.format.simple()
      ),
    }),
  ],
});
