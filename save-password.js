// ===== "Save password?" =====
// Asks the browser to offer to remember your login. You choose, and the browser keeps it: this site never stores it.
// Chrome and Edge use this. Safari and Firefox offer by themselves, using the labels on the form.
async function offerToSavePassword(email, password) {
  if (!window.PasswordCredential || !email || !password) return;
  try {
    const login = new PasswordCredential({ id: email, password });
    await Promise.race([
      navigator.credentials.store(login),
      new Promise((resolve) => setTimeout(resolve, 1500)),   // never hold up logging in
    ]);
  } catch (error) {
    // not allowed here: the browser may still offer by itself
  }
}
