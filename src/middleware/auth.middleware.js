
import jwt from "jsonwebtoken";

function authMiddleware(req, res, next) {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader) {
      return res.status(401).json({
        mensagem: "Token de autenticação não informado"
      });
    }

    const [scheme, token] = authHeader.split(" ");

    if (scheme !== "Bearer" || !token) {
      return res.status(401).json({
        mensagem: "Formato de token inválido"
      });
    }

    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET
    );

    // Disponibiliza o ID do usuário para a rota
    req.user = {
      id: Number(decoded.sub)
    };

    next();

  } catch (error) {
    return res.status(401).json({
      mensagem: "Token inválido ou expirado"
    });
  }
}

export default authMiddleware;
