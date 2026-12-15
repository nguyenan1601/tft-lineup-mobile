// LAN previews run over HTTP. Check the legacy command result before reporting success.
export async function copyCode(code: string): Promise<boolean> {
  if (navigator.clipboard?.writeText) {
    await navigator.clipboard.writeText(code);
    return true;
  }

  const field = document.createElement('textarea');
  field.value = code;
  field.readOnly = true;
  field.style.cssText = 'position:fixed;top:0;left:0;opacity:0;font-size:16px';
  document.body.appendChild(field);
  try {
    field.select();
    field.setSelectionRange(0, code.length);
    return document.execCommand('copy');
  } finally {
    field.remove();
  }
}
