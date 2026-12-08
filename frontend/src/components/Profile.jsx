
import { useEffect, useState } from "react";
import {
  UserRound,
  Mail,
  LockKeyhole,
  Save,
  ShieldCheck,
  Camera,
  Trash2,
  ImagePlus
} from "lucide-react";
import { apiRequest } from "../services/api";

function Profile({ user, onUpdated }) {
  const [name, setName] = useState(user?.name || "");
  const [email, setEmail] = useState(user?.email || "");

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [profileError, setProfileError] = useState("");
  const [profileSuccess, setProfileSuccess] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [passwordSuccess, setPasswordSuccess] = useState("");

  const [savingProfile, setSavingProfile] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);

  // Estados da foto de perfil
  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [savingImage, setSavingImage] = useState(false);
  const [imageError, setImageError] = useState("");
  const [imageSuccess, setImageSuccess] = useState("");

  // Cria e libera a URL temporária da prévia
  useEffect(() => {
    if (!selectedFile) {
      setPreviewUrl(null);
      return;
    }

    const objectUrl = URL.createObjectURL(selectedFile);
    setPreviewUrl(objectUrl);

    return () => URL.revokeObjectURL(objectUrl);
  }, [selectedFile]);

  async function handleProfileSubmit(event) {
    event.preventDefault();

    setProfileError("");
    setProfileSuccess("");
    setSavingProfile(true);

    try {
      const data = await apiRequest("/api/users/me", {
        method: "PATCH",
        body: JSON.stringify({ name, email })
      });

      // Preserva a foto de perfil já carregada
      onUpdated({
        ...user,
        ...data.usuario,
        profileImageUrl: user?.profileImageUrl || null
      });

      setProfileSuccess("Dados pessoais atualizados com sucesso.");
    } catch (error) {
      setProfileError(error.message);
    } finally {
      setSavingProfile(false);
    }
  }

  async function handlePasswordSubmit(event) {
    event.preventDefault();

    setPasswordError("");
    setPasswordSuccess("");

    if (newPassword !== confirmPassword) {
      setPasswordError("A confirmação da senha não corresponde.");
      return;
    }

    if (newPassword.length < 8) {
      setPasswordError("A nova senha deve ter pelo menos 8 caracteres.");
      return;
    }

    setSavingPassword(true);

    try {
      const data = await apiRequest("/api/users/me/password", {
        method: "PATCH",
        body: JSON.stringify({
          currentPassword,
          newPassword
        })
      });

      setPasswordSuccess(data.mensagem || "Senha alterada com sucesso.");

      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } catch (error) {
      setPasswordError(error.message);
    } finally {
      setSavingPassword(false);
    }
  }

  // Seleciona e valida a imagem
  function handleImageSelect(event) {
    const file = event.target.files?.[0];

    if (!file) return;

    setImageError("");
    setImageSuccess("");

    const allowedTypes = [
      "image/jpeg",
      "image/png",
      "image/webp"
    ];

    if (!allowedTypes.includes(file.type)) {
      setImageError("Formato inválido. Escolha JPEG, PNG ou WebP.");
      event.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setImageError("A imagem deve ter no máximo 5 MB.");
      event.target.value = "";
      return;
    }

    setSelectedFile(file);
  }

  // Envia a imagem para o backend e Cloudflare R2
  async function handleImageUpload() {
    if (!selectedFile) {
      setImageError("Selecione uma imagem primeiro.");
      return;
    }

    setImageError("");
    setImageSuccess("");
    setSavingImage(true);

    try {
      const formData = new FormData();
      formData.append("image", selectedFile);

      await apiRequest("/api/users/me/profile-image", {
        method: "POST",
        body: formData
      });

      // Busca uma nova URL assinada da imagem
      const imageData = await apiRequest(
        "/api/users/me/profile-image"
      );

      onUpdated({
        ...user,
        profileImageUrl: imageData.imageUrl
      });

      setSelectedFile(null);
      setImageSuccess("Foto de perfil atualizada com sucesso.");
    } catch (error) {
      setImageError(error.message);
    } finally {
      setSavingImage(false);
    }
  }

  // Remove a foto de perfil
  async function handleImageDelete() {
    setImageError("");
    setImageSuccess("");
    setSavingImage(true);

    try {
      await apiRequest("/api/users/me/profile-image", {
        method: "DELETE"
      });

      onUpdated({
        ...user,
        profileImageUrl: null
      });

      setSelectedFile(null);
      setImageSuccess("Foto de perfil removida com sucesso.");
    } catch (error) {
      setImageError(error.message);
    } finally {
      setSavingImage(false);
    }
  }

  const displayedImage = previewUrl || user?.profileImageUrl;

  return (
    <div className="profile-page">
      <section className="profile-heading">
        <div>
          <span className="eyebrow">SUA CONTA</span>
          <h1>Meu perfil</h1>
          <p>Gerencie seus dados pessoais e as configurações de segurança.</p>
        </div>
      </section>

      {/* Foto de perfil */}
      <section className="profile-card">
        <div className="profile-card-heading">
          <div className="profile-section-icon">
            <Camera size={20} />
          </div>

          <div>
            <h2>Foto de perfil</h2>
            <p>Personalize sua conta com uma imagem.</p>
          </div>
        </div>

        <div className="profile-image-section">
          <div className="profile-image-preview">
            {displayedImage ? (
              <img src={displayedImage} alt="Prévia da foto de perfil" />
            ) : (
              <UserRound size={42} />
            )}
          </div>

          <div className="profile-image-actions">
            <label
              htmlFor="profile-image-input"
              className="profile-image-select-button"
            >
              <ImagePlus size={17} />
              Escolher imagem
            </label>

            <input
              id="profile-image-input"
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={handleImageSelect}
              disabled={savingImage}
              hidden
            />

            <span className="profile-image-hint">
              JPEG, PNG ou WebP. Máximo de 5 MB.
            </span>
          </div>
        </div>

        {selectedFile && (
          <p className="profile-image-filename">
            Arquivo selecionado: {selectedFile.name}
          </p>
        )}

        {imageError && (
          <p className="profile-message error">{imageError}</p>
        )}

        {imageSuccess && (
          <p className="profile-message success">{imageSuccess}</p>
        )}

        <div className="profile-image-buttons">
          <button
            className="primary-button profile-save-button"
            type="button"
            onClick={handleImageUpload}
            disabled={!selectedFile || savingImage}
          >
            <Save size={17} />
            {savingImage ? "Enviando..." : "Salvar foto"}
          </button>

          {user?.profileImageUrl && (
            <button
              className="profile-remove-image-button"
              type="button"
              onClick={handleImageDelete}
              disabled={savingImage}
            >
              <Trash2 size={17} />
              Remover foto
            </button>
          )}
        </div>
      </section>

      {/* Dados pessoais */}
      <section className="profile-card">
        <div className="profile-card-heading">
          <div className="profile-section-icon">
            <UserRound size={20} />
          </div>

          <div>
            <h2>Dados pessoais</h2>
            <p>Atualize as informações da sua conta.</p>
          </div>
        </div>

        <form onSubmit={handleProfileSubmit}>
          <div className="profile-form-group">
            <label htmlFor="profile-name">Nome completo</label>

            <div className="profile-input-wrapper">
              <UserRound size={18} />

              <input
                id="profile-name"
                type="text"
                value={name}
                onChange={(event) => setName(event.target.value)}
                required
              />
            </div>
          </div>

          <div className="profile-form-group">
            <label htmlFor="profile-email">E-mail</label>

            <div className="profile-input-wrapper">
              <Mail size={18} />

              <input
                id="profile-email"
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                required
              />
            </div>
          </div>

          {profileError && (
            <p className="profile-message error">{profileError}</p>
          )}

          {profileSuccess && (
            <p className="profile-message success">{profileSuccess}</p>
          )}

          <button
            className="primary-button profile-save-button"
            type="submit"
            disabled={savingProfile}
          >
            <Save size={17} />
            {savingProfile ? "Salvando..." : "Salvar alterações"}
          </button>
        </form>
      </section>

      {/* Segurança */}
      <section className="profile-card">
        <div className="profile-card-heading">
          <div className="profile-section-icon security">
            <ShieldCheck size={20} />
          </div>

          <div>
            <h2>Segurança</h2>
            <p>Altere sua senha de acesso.</p>
          </div>
        </div>

        <form onSubmit={handlePasswordSubmit}>
          <div className="profile-form-group">
            <label htmlFor="current-password">Senha atual</label>

            <div className="profile-input-wrapper">
              <LockKeyhole size={18} />

              <input
                id="current-password"
                type="password"
                placeholder="Digite sua senha atual"
                value={currentPassword}
                onChange={(event) => setCurrentPassword(event.target.value)}
                required
              />
            </div>
          </div>

          <div className="profile-form-group">
            <label htmlFor="new-password">Nova senha</label>

            <div className="profile-input-wrapper">
              <LockKeyhole size={18} />

              <input
                id="new-password"
                type="password"
                placeholder="Mínimo de 8 caracteres"
                value={newPassword}
                onChange={(event) => setNewPassword(event.target.value)}
                minLength={8}
                required
              />
            </div>
          </div>

          <div className="profile-form-group">
            <label htmlFor="confirm-password">Confirmar nova senha</label>

            <div className="profile-input-wrapper">
              <LockKeyhole size={18} />

              <input
                id="confirm-password"
                type="password"
                placeholder="Digite a nova senha novamente"
                value={confirmPassword}
                onChange={(event) => setConfirmPassword(event.target.value)}
                minLength={8}
                required
              />
            </div>
          </div>

          {passwordError && (
            <p className="profile-message error">{passwordError}</p>
          )}

          {passwordSuccess && (
            <p className="profile-message success">{passwordSuccess}</p>
          )}

          <button
            className="primary-button profile-save-button"
            type="submit"
            disabled={savingPassword}
          >
            <LockKeyhole size={17} />
            {savingPassword ? "Alterando..." : "Alterar senha"}
          </button>
        </form>
      </section>
    </div>
  );
}

export default Profile;
