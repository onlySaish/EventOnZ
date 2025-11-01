import React, { useState } from 'react';
import SignupStep1 from './SignupStep1';
import SignupStep2 from './SignupStep2';
import SignupStep3 from './SignupStep3';
import type { createUserData } from '../authTypes';

const Signup: React.FC = () => {
  const [step, setStep] = useState<number>(1);
  const [userData, setUserData] = useState<Partial<createUserData>>({});

  const handleNextFromStep1 = (data: { email: string; password: string }) => {
    setUserData((prev) => ({ ...prev, email: data.email, password: data.password }));
    setStep(2);
  };

  const handleNextFromStep2 = () => {
    setStep(3);
  };

  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-gradient-to-b from-slate-950 via-slate-925 to-slate-900 pt-20">
      {step === 1 && <SignupStep1 nextStep={handleNextFromStep1} />}
      {step === 2 && <SignupStep2 nextStep={handleNextFromStep2} userData={userData} />}
      {step === 3 && <SignupStep3 userData={userData} />}
    </div>
  );
};

export default Signup;


