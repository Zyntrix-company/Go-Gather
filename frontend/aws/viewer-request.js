/**
 * CloudFront Function: viewer-request
 * Runtime: cloudfront-js-2.0
 *
 * How to attach it: aws/RUNBOOK.md.
 *
 *   1. /assets/* passes through untouched on every host, so a missing bundle is a real 404.
 *   2. gatherrgo.com → 301 www.gatherrgo.com, except /.well-known/* and /invite/*. iOS and
 *      Android verify app links on the apex and don't follow redirects.
 *   3. /invite/* is served by the app shell, and pages (no file extension) by their pre-rendered
 *      file: /about and /about/ → /about/index.html. A page that doesn't exist is a real 404.
 */
var APEX = 'gatherrgo.com';
var WWW = 'https://www.gatherrgo.com';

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

  var host = request.headers.host ? request.headers.host.value.toLowerCase() : '';
  if (host === APEX) {
    return {
      statusCode: 301,
      statusDescription: 'Moved Permanently',
      headers: {
        location: { value: WWW + uri + queryString(request.querystring) },
        'cache-control': { value: 'public, max-age=3600' },
        // Set here too: the viewer-response function may not run for a generated response.
        'strict-transport-security': { value: 'max-age=31536000; includeSubDomains' },
      },
    };
  }

  var lastSegment = uri.substring(uri.lastIndexOf('/') + 1);
  if (lastSegment.indexOf('.') === -1) {
    request.uri = uri + (uri.endsWith('/') ? '' : '/') + 'index.html';
  }

  return request;
}
