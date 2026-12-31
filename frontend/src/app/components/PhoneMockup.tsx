import React from 'react';
import homeScreen from '../../assets/images/group-travel-app-home-screen.webp';

export const PhoneMockup = () => {
  return (
    <div className="relative w-[300px] lg:w-[260px] h-auto bg-white/20 rounded-[40px] shadow-2xl border-[4px] border-slate-900 overflow-hidden mx-auto select-none">
       {/* Notch/Island area */}
       <div className="absolute top-0 left-1/2 -translate-x-1/2 w-1/3 h-6 bg-slate-900 rounded-b-xl z-20"></div>

       {/* Screen Content - Fits the frame to the image */}
       <img
          src={homeScreen}
          alt="GatherrGo app home screen with trip ideas, travel deals and an upcoming group trip to Japan"
          width={600}
          height={1301}
          // React 18 only passes the lowercase attribute through.
          {...{ fetchpriority: 'high' }}
          className="w-full h-auto block"
       />
    </div>
  );
};
