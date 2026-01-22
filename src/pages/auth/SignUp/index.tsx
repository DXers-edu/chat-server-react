import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import "../../../styles/auth.css";
import { signUp } from "../../../lib/chatApi";
import { setAuth } from "../../../lib/auth";

export default function SignUpPage() {
  const nav = useNavigate();
  const [name, setName] = useState("홍길동");
  const [email, setEmail] = useState("a@a.com");
  const [password, setPassword] = useState("123456");
  const [password2, setPassword2] = useState("123456");
  const [agree, setAgree] = useState(true);
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (!agree) return setError("약관 동의가 필요합니다.");
    if (password !== password2) return setError("비밀번호가 일치하지 않습니다.");

    try {
      const res = await signUp({ name, email, password });
      setAuth(res);
      nav("/chat");
    } catch (err: any) {
      setError(err.message ?? "회원가입 실패");
    }
  }

  return (
    <div className="auth-wrap">
      <div className="auth-card">
        <div className="auth-left">
          <div className="auth-brand">
            <div className="logo">C</div>
            <div className="auth-brand-text">
              <h1>Chat Demo</h1>
              <p>REST + Socket.IO MVP</p>
            </div>
          </div>

          <div className="hint">
            회원가입도 NestJS REST로 처리 후 토큰 저장 → /chat 진입
          </div>
        </div>

        <div className="auth-right">
          <h2 className="auth-title">회원가입</h2>
          <p className="auth-sub">가입 후 바로 로그인 상태로 들어갑니다.</p>

          <form className="form" onSubmit={onSubmit}>
            <div className="field">
              <label>이름</label>
              <input value={name} onChange={(e) => setName(e.target.value)} />
            </div>

            <div className="field">
              <label>이메일</label>
              <input value={email} onChange={(e) => setEmail(e.target.value)} type="email" />
            </div>

            <div className="field">
              <label>비밀번호</label>
              <input value={password} onChange={(e) => setPassword(e.target.value)} type="password" />
            </div>

            <div className="field">
              <label>비밀번호 확인</label>
              <input value={password2} onChange={(e) => setPassword2(e.target.value)} type="password" />
            </div>

            <label className="checkbox">
              <input checked={agree} onChange={(e) => setAgree(e.target.checked)} type="checkbox" />
              (필수) 이용약관 및 개인정보 처리방침에 동의합니다
            </label>

            {error ? <p style={{ color: "rgba(255,90,122,1)", margin: 0 }}>{error}</p> : null}

            <div className="auth-actions">
              <button className="btn primary" type="submit">회원가입</button>
              <Link className="btn" to="/auth/signin" style={{ textAlign: "center" }}>로그인으로</Link>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
