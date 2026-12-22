import React from 'react';
import * as m from 'motion/react-m';
import { Zap, Plus, Smile, DollarSign, CheckCircle2, PlayCircle, Calendar, FileText, Users, MapPin, Bell, Image as ImageIcon, CheckSquare, StickyNote, LayoutGrid, Camera, Download, Lock, UserCircle, Globe, Volleyball, Music } from 'lucide-react';
import { Link } from 'react-router-dom';
import { PhoneMockup } from '../components/PhoneMockup';
import { SweeIcon } from '../components/SweeIcon';
import { NotifyForm } from '../components/NotifyForm';
import { StoreBadges } from '../components/StoreBadges';
import SEO from '../components/SEO';
import { DEMO_VIDEO_URL, DOWNLOAD_PATH, HAS_STORE_LINK } from '../lib/links';
import expensesImage from '../../assets/images/group-expense-split-screen.webp';
import balancesImage from '../../assets/images/group-trip-balances-screen.webp';
import profileImage1 from '../../assets/images/trip-album-profile-tokyo-kyoto.webp';
import profileImage2 from '../../assets/images/trip-album-profile-dubai-petra.webp';
import feed1 from '../../assets/images/travel-feed-bali-villa-post.webp';
import feed2 from '../../assets/images/travel-feed-friends-sunset-post.webp';
import feed3 from '../../assets/images/travel-feed-usa-road-trip-post.webp';
import feed4 from '../../assets/images/travel-feed-canada-camping-post.webp';
import uluwatuImage from '../../assets/images/bali-uluwatu-temple.webp';
import seminyakImage from '../../assets/images/bali-seminyak-beach.webp';
import tanahLotImage from '../../assets/images/bali-tanah-lot.webp';
import waterfallImage from '../../assets/images/bali-waterfall.webp';
import hikingImage from '../../assets/images/friends-hiking.webp';
import selfieImage from '../../assets/images/friends-vacation-selfie.webp';
import dinnerImage from '../../assets/images/friends-dinner.webp';
import mapImage from '../../assets/images/friends-reading-map.webp';

// Not needed for first paint. If its chunk fails to load, go without the button.
const FloatingScrollButton = React.lazy(() =>
  import('../components/FloatingScrollButton')
    .then((mod) => ({ default: mod.FloatingScrollButton }))
    .catch(() => ({ default: () => null })),
);

// Organization, WebSite and MobileApplication live in index.html, the single source for them.
const homeSchema = {
  '@context': 'https://schema.org',
  '@type': 'WebPage',
  '@id': 'https://www.gatherrgo.com/#webpage',
  url: 'https://www.gatherrgo.com/',
  name: 'GatherrGo — Group Travel Planning App',
  isPartOf: { '@id': 'https://www.gatherrgo.com/#website' },
  about: { '@id': 'https://www.gatherrgo.com/#organization' },
};

export default function Home() {
  return (
    <div className="relative flex flex-col gap-8 pb-16 overflow-x-hidden bg-transparent -mt-24 pt-24">
      <SEO
        title="GatherrGo - All-in-One Group Travel & Event Collaboration App"
        description="Plan, organize, and experience trips with GatherrGo. Manage itineraries, store bookings, split expenses, share memories, and collaborate with your group."
        canonical="/"
        jsonLd={homeSchema}
      />
      <React.Suspense fallback={null}>
        <FloatingScrollButton />
      </React.Suspense>
      
      {/* Background Blobs */}
      <div className="absolute top-0 right-0 w-[800px] h-[800px] bg-[#008E82]/15 blur-[120px] rounded-full pointer-events-none -z-10 translate-x-1/3 -translate-y-1/4" />
      <div className="absolute top-[20%] left-0 w-[600px] h-[600px] bg-teal-400/10 blur-[100px] rounded-full pointer-events-none -z-10 -translate-x-1/3" />
      
      {/* Hero Section */}
      <section className="relative px-6 pt-10 pb-6 md:pt-20 md:pb-12 overflow-hidden">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-20 items-center relative z-10">
          <div className="flex flex-col gap-6 text-center lg:text-left items-center lg:items-start lg:pl-32 xl:pl-44">
            <h1 className="w-full text-left text-5xl md:text-7xl font-bold tracking-tight text-slate-900 leading-[1.1]">
              <span className="whitespace-nowrap">Group Travel,</span><br />
              Organized.<br />
              <span className="text-teal-600">Finally.</span>
            </h1>
            <p className="text-lg md:text-xl text-slate-600 max-w-lg leading-relaxed font-normal mt-2">
              Plan, vote, store tickets and split costs with your group, all in one space.
            </p>
            <p className="text-base text-slate-500 max-w-lg leading-relaxed">
              GatherrGo is a group trip planner with a shared itinerary and an easy way to split travel expenses.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 mt-6">
              {DEMO_VIDEO_URL && (
                <a href={DEMO_VIDEO_URL} target="_blank" rel="noopener noreferrer" className="px-8 py-4 rounded-full bg-cyan-50 text-slate-800 font-bold transition-all shadow-[0_4px_20px_-4px_rgba(0,0,0,0.1)] hover:shadow-[0_8px_25px_-4px_rgba(0,0,0,0.15)] hover:-translate-y-0.5 flex items-center justify-center gap-3 border border-cyan-100 group min-w-[180px]">
                  <PlayCircle className="w-6 h-6 text-teal-600 fill-teal-50/50" />
                  Watch Demo
                </a>
              )}
              <Link to={DOWNLOAD_PATH} className="text-center px-8 py-4 rounded-full bg-teal-500 hover:bg-teal-600 text-white font-bold transition-all shadow-[0_4px_14px_0_rgba(20,184,166,0.39)] hover:shadow-[0_6px_20px_rgba(20,184,166,0.23)] hover:-translate-y-0.5 min-w-[180px]">
                Get Started
              </Link>
            </div>
          </div>
          
          <m.div 
            initial={{ x: 20 }}
            animate={{ x: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="relative flex justify-center lg:justify-center xl:pr-12"
          >
            <div className="relative z-10 transform hover:scale-[1.02] transition-transform duration-700 ease-out">
              <PhoneMockup />
            </div>
          </m.div>
        </div>
      </section>

      {/* Feature 1: Create Trips */}
      <section className="px-6 py-12 relative">
        <div className="max-w-4xl mx-auto flex flex-col items-center text-center gap-12">
          <m.div 
            initial={{ y: 20 }}
            whileInView={{ y: 0 }}
            viewport={{ once: true }}
            className="space-y-8 w-full"
          >
            <div className="space-y-4 flex flex-col items-start md:items-center text-left md:text-center w-full">
              <div className="flex flex-row items-center justify-start md:justify-center gap-4 mb-6 md:mb-4">
                <div className="w-12 h-12 rounded-2xl bg-teal-100 flex items-center justify-center text-teal-600 border border-teal-200 shrink-0">
                  <Plus className="w-6 h-6" />
                </div>
                <h2 className="text-3xl md:text-5xl font-bold text-slate-900">
                  Create trips in <span className="text-teal-600">Seconds</span>
                </h2>
              </div>
              <p className="text-lg md:text-xl text-slate-600 font-normal leading-relaxed">
                Kickstart your adventure effortlessly. Upload documents, invite your squad, set the location, 
                and toggle reminders—all in one tap.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-4">
              {[
                { 
                  icon: <FileText className="w-5 h-5" />, 
                  title: "Extract Details", 
                  color: "bg-orange-100 text-orange-600"
                },
                { 
                  icon: <Users className="w-5 h-5" />, 
                  title: "Add Members", 
                  color: "bg-blue-100 text-blue-600"
                },
                { 
                  icon: <MapPin className="w-5 h-5" />, 
                  title: "Select Location", 
                  color: "bg-pink-100 text-pink-600"
                },
                { 
                  icon: <Bell className="w-5 h-5" />, 
                  title: "Add Reminders", 
                  color: "bg-violet-100 text-violet-600"
                }
              ].map((card, i) => (
                <div key={i} className="bg-white/60 p-4 sm:px-6 sm:py-4 rounded-xl border border-white/60 hover:border-teal-300 shadow-sm transition-all group flex flex-col sm:flex-row items-center sm:justify-start justify-center gap-3 h-24 sm:h-20">
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center transition-colors shrink-0 ${card.color}`}>
                    {card.icon}
                  </div>
                  <h3 className="font-bold text-slate-900 text-sm sm:text-base text-center sm:text-left leading-tight">{card.title}</h3>
                </div>
              ))}
            </div>
          </m.div>
        </div>
      </section>

      {/* Feature 2: AI Buddy Swee */}
      <section className="px-6 py-12 relative">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
           <m.div 
            initial={{ x: -20 }}
            whileInView={{ x: 0 }}
            viewport={{ once: true }}
            className="space-y-6"
          >
            <div className="flex flex-row items-center gap-4 mb-6">
              <div className="w-12 h-12 rounded-2xl bg-teal-100 flex items-center justify-center text-teal-600 border border-teal-200 shrink-0">
                <Smile className="w-6 h-6" />
              </div>
              <h2 className="text-3xl md:text-5xl font-bold text-slate-900">
                <span className="text-teal-600">Swee</span> - AI Buddy
              </h2>
            </div>
            <p className="text-lg md:text-xl text-slate-600 font-normal leading-relaxed">
              Planning a trip has never been easier. Swee learns your preferences and builds the perfect itinerary in seconds.
            </p>
             <div className="grid grid-cols-1 gap-6 mt-8">
              {[
                { 
                  title: "Personalized Planning", 
                  desc: "Ask Swee to plan your entire trip, from hotels to hidden gems.",
                  color: "bg-indigo-100 text-indigo-600"
                },
                { 
                  title: "Group Chat Collaboration", 
                  desc: "Add Swee to your group chat to suggest spots and settle debates.",
                  color: "bg-rose-100 text-rose-600"
                },
                { 
                  title: "Smart Recommendations", 
                  desc: "Get real-time suggestions based on your budget and style.",
                  color: "bg-amber-100 text-amber-600"
                }
              ].map((item, i) => (
                <div key={i} className="flex gap-4 p-4 rounded-xl bg-white/60 border border-white/60 hover:border-teal-300 shadow-sm transition-colors">
                   <div className="mt-1 min-w-[24px]">
                     <div className={`w-6 h-6 rounded-full flex items-center justify-center ${item.color}`}>
                       <Zap className="w-3 h-3" />
                     </div>
                   </div>
                   <div>
                     <h3 className="font-bold text-base text-slate-900">{item.title}</h3>
                     <p className="text-sm text-slate-500 mt-1">{item.desc}</p>
                   </div>
                </div>
              ))}
            </div>
          </m.div>
          <m.div 
            initial={{ x: 20 }}
            whileInView={{ x: 0 }}
            viewport={{ once: true }}
            className="relative min-h-[600px] md:min-h-[700px] flex items-center justify-center"
          >
            {/* Main Container with Grid Layout */}
            <div className="relative w-full max-w-[450px] mx-auto px-4">
              
              {/* Top Row - User Message */}
              <m.div 
                initial={{ y: -20 }}
                whileInView={{ y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: 0.2 }}
                className="mb-5"
              >
                <div className="bg-teal-500 text-white rounded-2xl rounded-tr-md px-3.5 py-2.5 shadow-lg max-w-[250px] ml-auto">
                  <p className="text-xs">Plan a 3-day trip to Bali for me and 3 friends. We love nature and beaches! 🌴</p>
                </div>
              </m.div>

              {/* Swee Response with Avatar */}
              <m.div 
                initial={{ x: -20 }}
                whileInView={{ x: 0 }}
                viewport={{ once: true }}
                transition={{ delay: 0.3 }}
                className="mb-5 flex items-start gap-2.5"
              >
                <div className="w-7 h-7 rounded-full bg-gradient-to-br from-teal-400 to-teal-600 flex items-center justify-center shrink-0 p-1">
                  <SweeIcon className="w-full h-full" />
                </div>
                <div className="bg-slate-100 rounded-2xl rounded-tl-md px-3.5 py-2.5 shadow-lg max-w-[250px]">
                  <p className="text-xs text-slate-900">Perfect! Here's your tropical getaway itinerary 🏝️</p>
                </div>
              </m.div>

              {/* Day 1 Card - Uluwatu */}
              <m.div 
                initial={{ scale: 0.9 }}
                whileInView={{ scale: 1 }}
                viewport={{ once: true }}
                transition={{ delay: 0.4 }}
                className="mb-3.5"
              >
                <div className="bg-white rounded-2xl overflow-hidden shadow-xl border-2 border-white hover:scale-[1.02] transition-transform">
                  <div className="flex gap-3.5 p-3.5">
                    <img 
                      src={uluwatuImage}
                      width={240}
                      height={240}
                      loading="lazy"
                      decoding="async"
                      alt="Waves breaking below the sea cliffs at Uluwatu, Bali" 
                      className="w-20 h-20 rounded-xl object-cover shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1.5">
                        <div className="px-2 py-0.5 bg-indigo-100 text-indigo-600 text-xs font-bold rounded-full">
                          Day 1
                        </div>
                      </div>
                      <h3 className="font-bold text-slate-900 mb-1 text-sm">Uluwatu Temple</h3>
                      <p className="text-xs text-slate-600 mb-1.5">Monkey Forest • Rice Terraces • Traditional Dinner</p>
                      <p className="text-sm text-teal-600 font-semibold">$450/group</p>
                    </div>
                  </div>
                </div>
              </m.div>

              {/* Day 2 Card - Seminyak Beach */}
              <m.div 
                initial={{ scale: 0.9 }}
                whileInView={{ scale: 1 }}
                viewport={{ once: true }}
                transition={{ delay: 0.5 }}
                className="mb-3.5"
              >
                <div className="bg-white rounded-2xl overflow-hidden shadow-xl border-2 border-white hover:scale-[1.02] transition-transform">
                  <div className="flex gap-3.5 p-3.5">
                    <img 
                      src={seminyakImage}
                      width={240}
                      height={240}
                      loading="lazy"
                      decoding="async"
                      alt="Sunset behind the beach umbrellas at Seminyak Beach, Bali" 
                      className="w-20 h-20 rounded-xl object-cover shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1.5">
                        <div className="px-2 py-0.5 bg-rose-100 text-rose-600 text-xs font-bold rounded-full">
                          Day 2
                        </div>
                      </div>
                      <h3 className="font-bold text-slate-900 mb-1 text-sm">Seminyak Beach</h3>
                      <p className="text-xs text-slate-600 mb-1.5">Beach Club • Snorkeling • Sunset Vibes</p>
                      <p className="text-sm text-teal-600 font-semibold">$520/group</p>
                    </div>
                  </div>
                </div>
              </m.div>

              {/* Day 3 & Day 4 - Two Column Grid */}
              <div className="grid grid-cols-2 gap-3.5">
                {/* Day 3 Card - Tanah Lot */}
                <m.div 
                  initial={{ scale: 0.9 }}
                  whileInView={{ scale: 1 }}
                  viewport={{ once: true }}
                  transition={{ delay: 0.6 }}
                >
                  <div className="bg-white rounded-xl overflow-hidden shadow-lg border-2 border-white hover:scale-[1.02] transition-transform h-full">
                    <img 
                      src={tanahLotImage}
                      width={480}
                      height={318}
                      loading="lazy"
                      decoding="async"
                      alt="Tanah Lot temple on its rock at the edge of the sea in Bali" 
                      className="w-full h-24 object-cover"
                    />
                    <div className="p-2.5">
                      <div className="px-2 py-0.5 bg-amber-100 text-amber-600 text-xs font-bold rounded-full inline-block mb-1.5">
                        Day 3
                      </div>
                      <h3 className="font-bold text-xs text-slate-900">Tanah Lot</h3>
                      <p className="text-xs text-slate-600 mb-1.5">Ocean Temple</p>
                      <p className="text-xs text-teal-600 font-semibold">$380/group</p>
                    </div>
                  </div>
                </m.div>

                {/* Day 4 Card - Waterfall */}
                <m.div 
                  initial={{ scale: 0.9 }}
                  whileInView={{ scale: 1 }}
                  viewport={{ once: true }}
                  transition={{ delay: 0.7 }}
                >
                  <div className="bg-white rounded-xl overflow-hidden shadow-lg border-2 border-white hover:scale-[1.02] transition-transform h-full">
                    <img 
                      src={waterfallImage}
                      width={480}
                      height={320}
                      loading="lazy"
                      decoding="async"
                      alt="Swimmer in the pool below a jungle waterfall in Bali" 
                      className="w-full h-24 object-cover"
                    />
                    <div className="p-2.5">
                      <div className="px-2 py-0.5 bg-emerald-100 text-emerald-600 text-xs font-bold rounded-full inline-block mb-1.5">
                        Bonus
                      </div>
                      <h3 className="font-bold text-xs text-slate-900">Waterfall Trek</h3>
                      <p className="text-xs text-slate-600 mb-1.5">Hidden Gem</p>
                      <p className="text-xs text-teal-600 font-semibold">$200/group</p>
                    </div>
                  </div>
                </m.div>
              </div>
            </div>
          </m.div>
        </div>
      </section>

      {/* Feature 3: Organize Your Way */}
      <section className="px-6 py-12 relative">
        <div className="max-w-4xl mx-auto flex flex-col items-center text-center gap-12">
          <m.div 
            initial={{ y: 20 }}
            whileInView={{ y: 0 }}
            viewport={{ once: true }}
            className="space-y-8 w-full"
          >
            <div className="space-y-4 flex flex-col items-start md:items-center text-left md:text-center w-full">
              <div className="flex flex-row items-center justify-start md:justify-center gap-4 mb-6 md:mb-4">
                <div className="w-12 h-12 rounded-2xl bg-teal-100 flex items-center justify-center text-teal-600 border border-teal-200 shrink-0">
                  <LayoutGrid className="w-6 h-6" />
                </div>
                <h2 className="text-3xl md:text-5xl font-bold text-slate-900">
                  Organize <span className="text-teal-600">your way</span>
                </h2>
              </div>
              <p className="text-lg md:text-xl text-slate-600 font-normal leading-relaxed">
                Upload docs, take notes, track expenses, and share moments—manage every detail exactly how you want.
              </p>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
              {[
                { 
                  icon: <FileText className="w-5 h-5" />, 
                  title: "Import Docs", 
                  color: "bg-orange-100 text-orange-600 group-hover:bg-orange-200"
                },
                { 
                  icon: <ImageIcon className="w-5 h-5" />, 
                  title: "Share Photos", 
                  color: "bg-pink-100 text-pink-600 group-hover:bg-pink-200"
                },
                { 
                  icon: <CheckSquare className="w-5 h-5" />, 
                  title: "Group Polls", 
                  color: "bg-violet-100 text-violet-600 group-hover:bg-violet-200"
                },
                { 
                  icon: <Plus className="w-5 h-5" />, 
                  title: "Add Activities", 
                  color: "bg-cyan-100 text-cyan-600 group-hover:bg-cyan-200"
                },
                { 
                  icon: <DollarSign className="w-5 h-5" />, 
                  title: "Track Expenses", 
                  color: "bg-emerald-100 text-emerald-600 group-hover:bg-emerald-200"
                },
                { 
                  icon: <StickyNote className="w-5 h-5" />, 
                  title: "Keep Notes", 
                  color: "bg-yellow-100 text-yellow-600 group-hover:bg-yellow-200"
                }
              ].map((card, i) => (
                <div key={i} className="bg-white/60 p-4 sm:px-6 sm:py-4 rounded-xl border border-white/60 hover:border-teal-300 shadow-sm transition-all group flex flex-col sm:flex-row items-center sm:justify-start justify-center gap-3 h-24 sm:h-20">
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center transition-colors shrink-0 ${card.color}`}>
                    {card.icon}
                  </div>
                  <h3 className="font-bold text-slate-900 text-sm sm:text-base text-center sm:text-left leading-tight">{card.title}</h3>
                </div>
              ))}
            </div>
          </m.div>
        </div>
      </section>

      {/* Feature 4: Money */}
      <section className="px-6 py-12 relative">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
          <m.div 
            initial={{ scale: 0.9 }}
            whileInView={{ scale: 1 }}
            viewport={{ once: true }}
            className="order-2 md:order-1 relative w-full h-[550px] sm:h-[650px] md:h-[700px] flex items-center justify-center [perspective:1000px] mt-8 md:mt-0"
          >
            {/* Background Image (Balances) */}
            <div className="absolute top-0 right-[5%] md:right-[15%] w-[65%] sm:w-[55%] md:w-[60%] lg:w-[50%] rounded-[2rem] shadow-[0_20px_40px_-15px_rgba(0,0,0,0.15)] border-[3px] border-slate-900 overflow-hidden bg-slate-900 transition-transform duration-700 hover:-translate-y-4 hover:rotate-2 z-10">
              <img 
                src={balancesImage}
                width={405}
                height={850}
                loading="lazy"
                decoding="async"
                alt="GatherrGo balances screen showing who owes whom on a group trip" 
                className="w-full h-auto block object-cover scale-[1.06]"
              />
            </div>
            
            {/* Foreground Image (Expenses) */}
            <div className="absolute bottom-0 left-[5%] md:left-[5%] w-[65%] sm:w-[55%] md:w-[60%] lg:w-[50%] rounded-[2rem] shadow-[0_30px_50px_-15px_rgba(0,142,130,0.3)] border-[3px] border-slate-900 overflow-hidden bg-slate-900 transition-transform duration-700 hover:-translate-y-4 hover:-rotate-2 z-20">
              <img 
                src={expensesImage}
                width={396}
                height={850}
                loading="lazy"
                decoding="async"
                alt="GatherrGo expenses screen with dinner, surfing and car rental split between friends" 
                className="w-full h-auto block object-cover scale-[1.06]"
              />
            </div>
          </m.div>
          <m.div 
            initial={{ x: 20 }}
            whileInView={{ x: 0 }}
            viewport={{ once: true }}
            className="order-1 md:order-2 space-y-6"
          >
            <div className="flex flex-row items-center gap-4 mb-6">
              <div className="w-12 h-12 rounded-2xl bg-teal-100 flex items-center justify-center text-teal-600 border border-teal-200 shrink-0">
                <DollarSign className="w-6 h-6" />
              </div>
              <h2 className="text-3xl md:text-5xl font-bold text-slate-900">
                Money Where <span className="text-teal-600">It Belongs</span>
              </h2>
            </div>
            <p className="text-lg md:text-xl text-slate-600 font-normal leading-relaxed">
              Add expenses to an activity or the trip. Split instantly. Zero awkwardness.
            </p>
             <ul className="space-y-4 pt-4">
              {[
                "Multi-currency support", 
                "Auto-balance calculation (who owes who)"
              ].map((item, i) => (
                <li key={i} className="flex items-center gap-3 text-slate-700">
                  <div className="w-6 h-6 rounded-full bg-teal-100 flex items-center justify-center text-teal-600 text-xs">
                     <CheckCircle2 className="w-4 h-4" />
                  </div>
                  {item}
                </li>
              ))}
            </ul>
          </m.div>
        </div>
      </section>

       {/* Feature 5: Memories */}
      <section className="px-6 py-12 relative">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-12 lg:gap-20 items-center">
           <m.div 
             initial={{ x: -20 }}
             whileInView={{ x: 0 }}
             viewport={{ once: true }}
             className="space-y-6"
           >
            <div className="flex flex-row items-center gap-4 mb-6">
              <div className="w-12 h-12 rounded-2xl bg-teal-100 flex items-center justify-center text-teal-600 border border-teal-200 shrink-0">
                <ImageIcon className="w-6 h-6" />
              </div>
              <h2 className="text-3xl md:text-5xl font-bold text-slate-900">Share <span className="text-teal-600">Memories</span></h2>
            </div>
             <p className="text-lg md:text-xl text-slate-600 font-normal leading-relaxed">
              Capture moments and upload photos directly to specific trip activities in seconds.
            </p>
            <div className="grid grid-cols-1 gap-6 mt-8">
              {[
                { 
                  title: "Snap & Sync Instantly", 
                  desc: "No more chasing photos in group chats. Everything is organized by activity.",
                  color: "bg-indigo-100 text-indigo-600",
                  icon: <Camera className="w-3 h-3" />
                },
                { 
                  title: "Export Your Way", 
                  desc: "Download your entire journey or select specific collections.",
                  color: "bg-rose-100 text-rose-600",
                  icon: <Download className="w-3 h-3" />
                },
                { 
                  title: "Public or Private", 
                  desc: "Keep memories intimate within the group or share your adventure with the world.",
                  color: "bg-amber-100 text-amber-600",
                  icon: <Lock className="w-3 h-3" />
                }
              ].map((item, i) => (
                <div key={i} className="flex gap-4 p-4 rounded-xl bg-white/60 border border-white/60 hover:border-teal-300 shadow-sm transition-colors">
                   <div className="mt-1 min-w-[24px]">
                     <div className={`w-6 h-6 rounded-full flex items-center justify-center ${item.color}`}>
                       {item.icon}
                     </div>
                   </div>
                   <div>
                     <h3 className="font-bold text-base text-slate-900">{item.title}</h3>
                     <p className="text-sm text-slate-500 mt-1">{item.desc}</p>
                   </div>
                </div>
              ))}
            </div>
           </m.div>
           <m.div 
             initial={{ scale: 0.95 }}
             whileInView={{ scale: 1 }}
             viewport={{ once: true }}
             className="relative grid grid-cols-2 gap-4 md:gap-6 px-2 md:px-0"
           >
              <div className="flex flex-col gap-4 md:gap-6 mt-8 md:mt-12">
                <img 
                  src={hikingImage}
                  width={486}
                  height={608}
                  loading="lazy"
                  decoding="async"
                  alt="Friends with backpacks hugging on a forest hike" 
                  className="w-full aspect-[4/5] object-cover rounded-3xl shadow-xl shadow-teal-900/10 border-[6px] border-white -rotate-3 hover:rotate-0 transition-all duration-300 hover:scale-105 hover:z-10 relative" 
                />
                <img 
                  src={selfieImage}
                  width={608}
                  height={608}
                  loading="lazy"
                  decoding="async"
                  alt="Four friends taking a group selfie outdoors" 
                  className="w-full aspect-square object-cover rounded-3xl shadow-xl shadow-teal-900/10 border-[6px] border-white rotate-2 hover:rotate-0 transition-all duration-300 hover:scale-105 hover:z-10 relative" 
                />
              </div>
              <div className="flex flex-col gap-4 md:gap-6 mb-8 md:mb-12">
                <img 
                  src={dinnerImage}
                  width={608}
                  height={608}
                  loading="lazy"
                  decoding="async"
                  alt="Friends talking over pizza and coffee at a restaurant" 
                  className="w-full aspect-square object-cover rounded-3xl shadow-xl shadow-teal-900/10 border-[6px] border-white rotate-3 hover:rotate-0 transition-all duration-300 hover:scale-105 hover:z-10 relative" 
                />
                <img 
                  src={mapImage}
                  width={486}
                  height={608}
                  loading="lazy"
                  decoding="async"
                  alt="Two travelers exploring a city with a paper map and a camera" 
                  className="w-full aspect-[4/5] object-cover rounded-3xl shadow-xl shadow-teal-900/10 border-[6px] border-white -rotate-2 hover:rotate-0 transition-all duration-300 hover:scale-105 hover:z-10 relative" 
                />
              </div>
           </m.div>
        </div>
      </section>
      
      {/* Feature 5.5: Profiles */}
      <section className="px-6 py-12 md:py-24 relative">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-16 lg:gap-20 items-center">
          <m.div 
            initial={{ x: 20 }}
            whileInView={{ x: 0 }}
            viewport={{ once: true }}
            className="space-y-6 order-1 md:order-2"
          >
            <div className="space-y-4 flex flex-col items-start w-full">
              <div className="flex flex-row items-center gap-4 mb-6 md:mb-4">
                <div className="w-12 h-12 rounded-2xl bg-teal-100 flex items-center justify-center text-teal-600 border border-teal-200 shrink-0">
                  <UserCircle className="w-6 h-6" />
                </div>
                <h2 className="text-3xl md:text-5xl font-bold text-slate-900">
                  Your <span className="text-teal-600">Album</span>
                </h2>
              </div>
              <p className="text-lg md:text-xl text-slate-600 font-normal leading-relaxed">
                Maintain a beautifully organized profile containing albums of all your past trips and unforgettable events. Relive your favorite moments anytime.
              </p>
            </div>
          </m.div>
          
          <m.div 
            initial={{ scale: 0.95 }}
            whileInView={{ scale: 1 }}
            viewport={{ once: true }}
            className="relative flex flex-row items-center justify-center gap-4 order-2 md:order-1 px-2"
          >
            {/* Phone 1 */}
            <div className="relative w-[45%] max-w-[260px] h-auto bg-white/20 rounded-[28px] sm:rounded-[36px] md:rounded-[40px] shadow-2xl border-[3px] sm:border-[4px] border-slate-900 overflow-hidden transform -translate-y-4 md:-translate-y-6 rotate-2 hover:rotate-0 hover:z-10 transition-all duration-500">
               <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[35%] h-[18px] sm:h-5 md:h-6 bg-slate-900 rounded-b-xl sm:rounded-b-2xl z-20"></div>
               <img 
                  src={profileImage1}
                  width={520}
                  height={1120}
                  loading="lazy"
                  decoding="async"
                  alt="GatherrGo profile with albums from trips to Tokyo and Kyoto" 
                  className="w-full h-auto block"
               />
            </div>
            
            {/* Phone 2 */}
            <div className="relative w-[45%] max-w-[260px] h-auto bg-white/20 rounded-[28px] sm:rounded-[36px] md:rounded-[40px] shadow-2xl border-[3px] sm:border-[4px] border-slate-900 overflow-hidden transform translate-y-6 md:translate-y-10 -rotate-3 hover:rotate-0 hover:z-10 transition-all duration-500">
               <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[35%] h-[18px] sm:h-5 md:h-6 bg-slate-900 rounded-b-xl sm:rounded-b-2xl z-20"></div>
               <img 
                  src={profileImage2}
                  width={520}
                  height={1132}
                  loading="lazy"
                  decoding="async"
                  alt="GatherrGo profile with albums from trips to Dubai and Petra" 
                  className="w-full h-auto block"
               />
            </div>
          </m.div>
        </div>
      </section>

      {/* Feature 5.75: Feeds */}
      <section className="px-6 py-12 md:py-24 relative">
        <div className="max-w-7xl mx-auto">
          <m.div 
            initial={{ y: 30 }}
            whileInView={{ y: 0 }}
            viewport={{ once: true }}
            className="flex flex-col items-start lg:items-center text-left lg:text-center mb-16"
          >
            <div className="flex flex-row items-center justify-start lg:justify-center gap-4 mb-6 w-full">
              <div className="w-12 h-12 rounded-2xl bg-teal-100 flex items-center justify-center text-teal-600 border border-teal-200 shrink-0">
                <Globe className="w-6 h-6" />
              </div>
              <h2 className="text-3xl md:text-5xl font-bold text-slate-900">
                <span className="text-teal-600">Explore</span> Adventures
              </h2>
            </div>
            <p className="text-lg md:text-xl text-slate-600 font-normal leading-relaxed max-w-3xl text-left lg:text-center lg:mx-auto">
              Discover breathtaking journeys from travelers around the world. Explore their detailed itineraries, transparent expenses, and connect to follow their future adventures.
            </p>
          </m.div>

          <div className="columns-2 lg:columns-4 gap-4 md:gap-6 lg:gap-8">
            {[
              { src: feed1, width: 351, height: 590, alt: 'Bali Bliss, a 7-day trip post with a villa pool seen from above' },
              { src: feed2, width: 346, height: 613, alt: 'Golden Hour Vibes, a 4-day trip post from Spain with friends at sunset' },
              { src: feed3, width: 347, height: 386, alt: 'Roadtrip to Nowhere, a 10-day USA trip post with a white convertible' },
              { src: feed4, width: 352, height: 607, alt: 'Alpine Camping, a 2-day Canada trip post with a mountain view from a tent' },
            ].map((feed, idx) => (
              <m.div
                key={idx}
                initial={{ y: 40 }}
                whileInView={{ y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: idx * 0.1, duration: 0.5 }}
                className="break-inside-avoid mb-4 md:mb-6 lg:mb-8 group relative rounded-2xl md:rounded-3xl overflow-hidden shadow-lg shadow-slate-200/50 border-[2px] md:border-[3px] border-white/80 bg-white hover:-translate-y-2 hover:shadow-2xl hover:shadow-teal-900/10 transition-all duration-300 cursor-pointer"
              >
                <img 
                  src={feed.src}
                  width={feed.width}
                  height={feed.height}
                  loading="lazy"
                  decoding="async"
                  alt={feed.alt} 
                  className="w-full h-auto block transform group-hover:scale-[1.02] transition-transform duration-500" 
                />
              </m.div>
            ))}
          </div>
        </div>
      </section>

      {/* Feature 6: More Than Trips */}
       <section className="px-6 py-12 relative">
        <div className="max-w-7xl mx-auto mb-12 flex flex-col items-center text-center">
            <div className="flex flex-row items-center justify-center gap-4 mb-6 w-full">
              <div className="w-12 h-12 rounded-2xl bg-teal-100 flex items-center justify-center text-teal-600 border border-teal-200 shrink-0">
                <LayoutGrid className="w-6 h-6" />
              </div>
              <h2 className="text-3xl md:text-5xl font-bold text-slate-900">More Than <span className="text-teal-600">Trips</span></h2>
            </div>
            <p className="text-lg md:text-xl text-slate-600 font-normal max-w-2xl text-center mx-auto">
              Plan, organize, split costs, and share memories. The same powerful tools that simplify your travels work perfectly for every celebration.
            </p>
        </div>
        <div className="max-w-4xl mx-auto grid grid-cols-2 gap-4 md:gap-6">
           {[
             { title: "Birthdays", color: "bg-pink-100 text-pink-600", icon: <Smile className="w-5 h-5" /> },
             { title: "Sports", color: "bg-indigo-100 text-indigo-600", icon: <Volleyball className="w-5 h-5" /> },
             { title: "Concerts", color: "bg-amber-100 text-amber-600", icon: <Music className="w-5 h-5" /> },
             { title: "Weddings", color: "bg-rose-100 text-rose-600", icon: <Calendar className="w-5 h-5" /> }
           ].map((item, i) => (
             <m.div
               key={i}
               initial={{ y: 20 }}
               whileInView={{ y: 0 }}
               viewport={{ once: true }}
               transition={{ delay: i * 0.1 }}
               className="flex items-center gap-4 p-4 rounded-xl bg-white/60 border border-white/60 hover:border-teal-300 shadow-sm transition-colors cursor-pointer group"
             >
               <div className="min-w-[40px]">
                 <div className={`w-10 h-10 rounded-full flex items-center justify-center ${item.color} group-hover:scale-110 transition-transform`}>
                   {item.icon}
                 </div>
               </div>
               <div className="text-left">
                 <h3 className="font-bold text-base md:text-base text-slate-900">{item.title}</h3>
               </div>
             </m.div>
           ))}
        </div>
      </section>

      {/* CTA Section */}
      <section id="download" className="px-6 py-12 scroll-mt-20">
        <div className="max-w-5xl mx-auto text-center relative p-12 rounded-3xl overflow-hidden border border-teal-100 shadow-2xl shadow-teal-900/10">
          <div className="absolute inset-0 bg-gradient-to-br from-teal-50 to-white" />
          
          <div className="relative z-10">
            <h2 className="text-[30px] sm:text-4xl md:text-5xl font-bold text-slate-900 mb-4 md:mb-6 tracking-tight">Ready to <span className="text-teal-600">GatherrGo</span>?</h2>
            <p className="text-sm md:text-lg text-slate-600 mb-8 mx-auto leading-relaxed max-w-[280px] md:max-w-none">
              {HAS_STORE_LINK
                ? 'Get the app and start your next trip with your group.'
                : "Leave your email and we'll tell you when the app is ready to download."}
            </p>
            {HAS_STORE_LINK ? (
              <StoreBadges className="flex flex-col sm:flex-row items-center justify-center gap-4" />
            ) : (
              <NotifyForm />
            )}
          </div>
        </div>
      </section>
    </div>
  );
}