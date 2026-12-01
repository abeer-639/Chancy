import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin("./src/i18n/request.ts");

const nextConfig: NextConfig = {
  // The root layout lists public/images at request time (src/lib/available-images.ts). On serverless hosts
  // the public folder is not part of the function by default, so include it for every route.
  outputFileTracingIncludes: { "/**/*": ["./public/images/**/*"] },
};

export default withNextIntl(nextConfig);
