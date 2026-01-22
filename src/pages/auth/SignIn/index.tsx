import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import "../../../styles/auth.css";
import { signIn } from "../../../lib/chatApi";
import { setAuth } from "../../../lib/auth";

export default function SignInPage() {
  const nav = useNavigate();
  const [email, setEmail] = useState("a@a.com");
  const [password, setPassword] = useState("123456");
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    try {
      const res = await signIn({ email, password });
      setAuth(res);
      nav("/chat");
    } catch (err: any) {
      setError(err.message ?? "로그인 실패");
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
            흐름: <b>로그인</b> → 방 목록 → 룸 join → 실시간 전송/수신
          </div>
        </div>

        <div className="auth-right">
          <h2 className="auth-title">로그인</h2>
          <p className="auth-sub">NestJS REST로 토큰을 발급받습니다.</p>

          <form className="form" onSubmit={onSubmit}>
            <div className="field">
              <label>이메일</label>
              <input value={email} onChange={(e) => setEmail(e.target.value)} type="email" />
            </div>

            <div className="field">
              <label>비밀번호</label>
              <input value={password} onChange={(e) => setPassword(e.target.value)} type="password" />
            </div>

            {error ? <p style={{ color: "rgba(255,90,122,1)", margin: 0 }}>{error}</p> : null}

            <div className="auth-actions">
              <button className="btn primary" type="submit">
                로그인
              </button>
            </div>
          </form>

          <div className="auth-footer">
            <span>계정이 없나요?</span>
            <Link className="link" to="/auth/signup">
              회원가입
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
