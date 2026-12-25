// Each tab's CSS arrives as one bundle that fills the <style data-css>
// placeholders index.html keeps in the original cascade order.
export async function loadStyles(section) {
  const empty = document.querySelector('style[data-tab="'+section+'"]:empty')
  // Kimia.script retries flaky downloads and never fetches a file twice.
  if (empty) await window.Kimia.script('core/bundle/css-'+section+'.js')
}
