/**
 * CloudFront Function: viewer-request
 * Runtime: cloudfront-js-2.0
 *
 * How to attach it: aws/RUNBOOK.md.
 *
 *   1. /assets/* passes through untouched on every host, so a missing bundle is a real 404.
 *   2. gatherrgo.com → 301 www.gatherrgo.com, except /.well-known/* and /invite/*. iOS and
 *      Android verify app links on the apex and don't follow redirects.
 *   3. Retired blog posts → 301 to the guide that replaced them, once BLOG_GUIDE_REDIRECTS_ENABLED
 *      is true.
 *   4. /invite/* is served by the app shell, and pages (no file extension) by their pre-rendered
 *      file: /about and /about/ → /about/index.html. A page that doesn't exist is a real 404.
 */
var APEX = 'gatherrgo.com';
var WWW = 'https://www.gatherrgo.com';

// Keep this false until the three guides are published and live: aws/RUNBOOK.md, section 9.
var BLOG_GUIDE_REDIRECTS_ENABLED = false;
var BLOG_GUIDE_REDIRECTS = {
  '/blogs/how-to-plan-group-trip-without-chaos': '/blogs/how-to-plan-a-group-trip',
  '/blogs/top-apps-group-travel-planning': '/blogs/how-to-plan-a-group-trip',
  '/blogs/goa-trip-cost-budget-breakdown': '/blogs/group-trip-budget',
  '/blogs/scuba-diving-andaman-guide': '/blogs/group-trip-ideas',
  '/blogs/thailand-nightlife-guide': '/blogs/group-trip-ideas',
  '/blogs/top-6-cities-usa-first-time-travelers': '/blogs/group-trip-ideas',
};

function queryString(query) {
  var parts = [];
  for (var key in query) {
    var item = query[key];
    var values = item.multiValue || [item];
    for (var i = 0; i < values.length; i++) {
      parts.push(values[i].value === '' ? key : key + '=' + values[i].value);
    }
  }
  return parts.length ? '?' + parts.join('&') : '';
}

function redirect(location) {
  return {
    statusCode: 301,
    statusDescription: 'Moved Permanently',
    headers: {
      location: { value: location },
      'cache-control': { value: 'public, max-age=3600' },
      // Set here too: the viewer-response function may not run for a generated response.
      'strict-transport-security': { value: 'max-age=31536000; includeSubDomains' },
    },
  };
}

function handler(event) {
  var request = event.request;
  var uri = request.uri;

  if (uri.startsWith('/assets/')) return request;
  if (uri.startsWith('/.well-known/')) return request;

  // Always the app, even if a token contains a dot.
  if (uri.startsWith('/invite/')) {
    request.uri = '/__spa-fallback.html';
    return request;
  }

  // Before the apex redirect, so gatherrgo.com/blogs/<old> takes one hop and not two.
  if (BLOG_GUIDE_REDIRECTS_ENABLED) {
    var guide = BLOG_GUIDE_REDIRECTS[uri.endsWith('/') ? uri.slice(0, -1) : uri];
    if (guide) return redirect(WWW + guide + queryString(request.querystring));
  }

  var host = request.headers.host ? request.headers.host.value.toLowerCase() : '';
  if (host === APEX) {
    return redirect(WWW + uri + queryString(request.querystring));
  }

  var lastSegment = uri.substring(uri.lastIndexOf('/') + 1);
  if (lastSegment.indexOf('.') === -1) {
    request.uri = uri + (uri.endsWith('/') ? '' : '/') + 'index.html';
  }

  return request;
}
