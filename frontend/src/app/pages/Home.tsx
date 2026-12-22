import React from 'react';
import * as m from 'motion/react-m';
import { Zap, Plus, Smile, DollarSign, CheckCircle2, PlayCircle, Calendar, FileText, Users, MapPin, Bell, Image as ImageIcon, CheckSquare, StickyNote, LayoutGrid, Camera, UserCircle, Volleyball, Music } from 'lucide-react';
import { Link } from 'react-router';
import { PhoneMockup } from '../components/PhoneMockup';
import { SweeIcon } from '../components/SweeIcon';
import { DownloadSection } from '../components/DownloadSection';
import { Faq } from '../components/Faq';
import { homeFaqs } from '../content/homeFaqs';
import { buildMeta, DEFINITION, faqSchema, homeSchemas } from '../lib/meta';
import { useHydrated } from '../lib/useHydrated';
import { DEMO_VIDEO_URL, DOWNLOAD_PATH } from '../lib/links';
import expensesImage from '../../assets/images/group-expense-split-screen.webp';
import balancesImage from '../../assets/images/group-trip-balances-screen.webp';
import profileImage1 from '../../assets/images/trip-album-profile-tokyo-kyoto.webp';
import profileImage2 from '../../assets/images/trip-album-profile-dubai-petra.webp';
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

const textLink = 'font-semibold text-teal-700 hover:text-teal-600 transition-colors';

export const meta = () =>
  buildMeta({
    title: 'Group Trip Planner App – GatherrGo',
    description:
      'GatherrGo is a group trip planner app with a shared itinerary, split expenses, trip documents, polls and photos, so your group plans in one space.',
    path: '/',
    jsonLd: [...homeSchemas, faqSchema(homeFaqs)],
  });

export default function Home() {
  const hydrated = useHydrated();

  return (
    <div className="relative flex flex-col gap-8 pb-16 overflow-x-hidden bg-transparent -mt-24 pt-24">
      {hydrated && (
        <React.Suspense fallback={null}>
          <FloatingScrollButton />
        </React.Suspense>
      )}
      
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

      {/* Definition */}
      <section className="px-6 py-12 relative">
        <div className="max-w-4xl mx-auto text-left md:text-center space-y-6">
          <h2 className="text-3xl md:text-5xl font-bold text-slate-900">
            What is <span className="text-teal-600">GatherrGo</span>?
          </h2>
          <p className="text-lg md:text-xl text-slate-600 font-normal leading-relaxed">{DEFINITION}</p>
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
                  Start a trip in <span className="text-teal-600">One Form</span>
                </h2>
              </div>
              <p className="text-lg md:text-xl text-slate-600 font-normal leading-relaxed">
                Name the trip and set the dates and places. Add documents, members and reminders in the same
                form, or leave them for later.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-4">
              {[
                { 
                  icon: <FileText className="w-5 h-5" />, 
                  title: "Import from Email", 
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
              Tell Swee where you're going and who's coming. It drafts a day-by-day itinerary, and nothing is saved until you say so.
            </p>
             <div className="grid grid-cols-1 gap-6 mt-8">
              {[
                { 
                  title: "Personalized Planning", 
                  desc: "Set the group, budget and focus, such as food or nature, and Swee plans around them.",
                  color: "bg-indigo-100 text-indigo-600"
                },
                { 
                  title: "Saves to Your Trip", 
                  desc: "Approve the plan and its activities appear in the itinerary your group shares.",
                  color: "bg-rose-100 text-rose-600"
                },
                { 
                  title: "Answers Along the Way", 
                  desc: "Ask about the best season, local food, packing or how to get there.",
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
            <p><Link to="/features/swee-ai-assistant" className={textLink}>What Swee can and can't do</Link></p>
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
                Every trip has a place for its documents, photos, polls, activities, expenses and notes.
              </p>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
              {[
                { 
                  icon: <FileText className="w-5 h-5" />, 
                  title: "Import Docs", 
                  to: "/features/trip-documents",
                  color: "bg-orange-100 text-orange-600 group-hover:bg-orange-200"
                },
                { 
                  icon: <ImageIcon className="w-5 h-5" />, 
                  title: "Share Photos", 
                  to: "/features/group-photos",
                  color: "bg-pink-100 text-pink-600 group-hover:bg-pink-200"
                },
                { 
                  icon: <CheckSquare className="w-5 h-5" />, 
                  title: "Group Polls", 
                  to: "/features/polls",
                  color: "bg-violet-100 text-violet-600 group-hover:bg-violet-200"
                },
                { 
                  icon: <Plus className="w-5 h-5" />, 
                  title: "Add Activities", 
                  to: "/features/shared-itinerary",
                  color: "bg-cyan-100 text-cyan-600 group-hover:bg-cyan-200"
                },
                { 
                  icon: <DollarSign className="w-5 h-5" />, 
                  title: "Track Expenses", 
                  to: "/features/split-expenses",
                  color: "bg-emerald-100 text-emerald-600 group-hover:bg-emerald-200"
                },
                { 
                  icon: <StickyNote className="w-5 h-5" />, 
                  title: "Keep Notes", 
                  to: "/help",
                  color: "bg-yellow-100 text-yellow-600 group-hover:bg-yellow-200"
                }
              ].map((card, i) => (
                <Link key={i} to={card.to} className="bg-white/60 p-4 sm:px-6 sm:py-4 rounded-xl border border-white/60 hover:border-teal-300 shadow-sm transition-all group flex flex-col sm:flex-row items-center sm:justify-start justify-center gap-3 h-24 sm:h-20">
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center transition-colors shrink-0 ${card.color}`}>
                    {card.icon}
                  </div>
                  <h3 className="font-bold text-slate-900 text-sm sm:text-base text-center sm:text-left leading-tight">{card.title}</h3>
                </Link>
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
              Add expenses to an activity or the trip, split them, and everyone sees who owes whom.
            </p>
             <ul className="space-y-4 pt-4">
              {[
                "Every currency tracked and settled separately", 
                "Balances worked out for you, with fewer payments to settle up"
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
              Add photos and videos to the trip, or put photos on the activity where you took them.
            </p>
            <div className="grid grid-cols-1 gap-6 mt-8">
              {[
                { 
                  title: "One Place for the Group", 
                  desc: "No more chasing photos in group chats. Everyone adds theirs to the same trip.",
                  color: "bg-indigo-100 text-indigo-600",
                  icon: <Camera className="w-3 h-3" />
                },
                { 
                  title: "Kept in Your Gallery", 
                  desc: "Past trips and events stay in your gallery, and you can make your own albums.",
                  color: "bg-rose-100 text-rose-600",
                  icon: <ImageIcon className="w-3 h-3" />
                },
                { 
                  title: "Seen by Friends", 
                  desc: "Your gallery is open to the friends you have accepted, not to the public.",
                  color: "bg-amber-100 text-amber-600",
                  icon: <Users className="w-3 h-3" />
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
                Your profile keeps an album for every past trip and event, so you can look back on them whenever you like.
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
              Events get the same documents, expenses, polls, notes and photos as a trip, for one date and place.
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
        <p className="mt-8 text-center text-slate-600">
          Planning guides:{' '}
          <Link to="/plan/bachelor-bachelorette-trip" className={textLink}>bachelor and bachelorette trips</Link>,{' '}
          <Link to="/plan/family-reunion" className={textLink}>family reunions</Link> and{' '}
          <Link to="/plan/friends-road-trip" className={textLink}>road trips with friends</Link>.
        </p>
      </section>

      {/* FAQ */}
      <section className="px-6 py-12 relative">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-3xl md:text-5xl font-bold text-slate-900 text-left md:text-center mb-8 md:mb-12">
            Frequently Asked <span className="text-teal-600">Questions</span>
          </h2>
          <Faq items={homeFaqs} />
          <p className="mt-8 text-center text-slate-600">
            More answers in <Link to="/help" className={textLink}>Help</Link>. Choosing between apps? Compare GatherrGo with{' '}
            <Link to="/compare/splitwise" className={textLink}>Splitwise</Link> or{' '}
            <Link to="/compare/wanderlog" className={textLink}>Wanderlog</Link>.
          </p>
        </div>
      </section>

      {/* CTA Section */}
      <DownloadSection className="px-6 py-12" />
    </div>
  );
}