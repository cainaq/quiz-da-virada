// Única parte que conversa com o Firebase
const configurado = () => !Object.values(CONFIG_FIREBASE).some(v => !v || v.includes('COLE_AQUI')) && !!CONFIG_FIREBASE.databaseURL;
async function conectar() {
  firebase.initializeApp(CONFIG_FIREBASE);
  const { user } = await firebase.auth().signInAnonymously(); // sem cadastro para os convidados
  const db = firebase.database();
  return {
    uid: user.uid,
    agora: firebase.database.ServerValue.TIMESTAMP,
    gravar: (caminho, valor) => db.ref(caminho).set(valor),
    ouvir(caminho, fn, erro) {
      const ref = db.ref(caminho), f = ref.on('value', s => fn(s.val()), erro);
      return () => ref.off('value', f);
    }
  };
}
