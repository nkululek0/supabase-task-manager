import { useEffect, useState } from "react";

import supabase from "../lib/supabase-client";

import { TaskManager } from "../components/task-manager";
import { Auth } from "../components/auth";

function App() {
  const [session, setSession] = useState<any>(null);
  const fetchSession = async () => {
    const currentSession = await supabase.auth.getSession();
    console.log(currentSession);
    setSession(currentSession.data.session);
  };

  useEffect(() => {
    fetchSession();

    const { data: authListener } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        setSession(session);
      }
    );

    return () => {
      authListener.subscription.unsubscribe();
    };
  }, []);

  const logout = async () => {
    await supabase.auth.signOut();
  };

  return (
    <>
      {
        session ? (
          <>
            <p>
              <span>Logged in as { session.user.email }</span>
              <button onClick={ logout }>Logout</button>
            </p>
            <TaskManager />
          </>
        ) : (
          <Auth />
        )
      }
    </>
  )
};

export default App;
