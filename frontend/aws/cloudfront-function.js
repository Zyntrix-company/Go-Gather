/**
 * CloudFront Function: viewer-response
 * Runtime: cloudfront-js-2.0
 *
 * Adds security headers to every page. How to attach it: aws/RUNBOOK.md.
 */
function handler(event) {
  var response = event.response;
  var headers  = response.headers;

  // Prevents clickjacking
  headers['x-frame-options'] = { value: 'SAMEORIGIN' };
  // Prevents MIME sniffing (important for SEO crawlers and security)
  headers['x-content-type-options'] = { value: 'nosniff' };
  // Forces HTTPS for 1 year (only added on HTTPS responses — CloudFront always serves HTTPS)
  headers['strict-transport-security'] = { value: 'max-age=31536000; includeSubDomains' };
  // Controls referrer info sent to external links
  headers['referrer-policy'] = { value: 'strict-origin-when-cross-origin' };

  return response;
}
