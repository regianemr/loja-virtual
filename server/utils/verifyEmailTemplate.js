const verifyEmailTemplate = ({ name, url }) => {
  return `
  <p>Prezado ${name}</p>
  <p>Obrigado por se cadastrar na nossa Loja</p>
  <a href=${url} style="color:black;background: orange; margin-top: 10px, padding: 20px, display: block">
    Verificar o Email
  </a>
  `
}

export default verifyEmailTemplate