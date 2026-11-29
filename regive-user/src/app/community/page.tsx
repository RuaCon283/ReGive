
'use client';

import React from 'react';
import { CommunitySidebar } from '@/components/community/CommunitySidebar';
import { CommunityRightSidebar } from '@/components/community/CommunityRightSidebar';
import { CommunityFeed } from '@/components/community/CommunityFeed';

export default function CommunityPage() {
  return (
    <div className="min-h-screen bg-n-s100">

      <div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 py-6">

        <div className="grid grid-cols-1 lg:grid-cols-[240px_minmax(0,1fr)] xl:grid-cols-[260px_minmax(0,1fr)_280px] gap-6 xl:gap-8 items-start">

          {/* ── Left Sidebar ── */}
          <div className="hidden lg:block sticky top-[92px]">
            <CommunitySidebar />
          </div>

          {/* ── Main Community Feed ── */}
          <main className="w-full min-w-0 max-w-[680px] mx-auto space-y-4">

            <CommunityFeed />

          </main>

          {/* ── Right Sidebar ── */}
          <div className="hidden xl:block sticky top-[92px]">
            <CommunityRightSidebar />
          </div>

        </div>

      </div>

    </div>
  );
}
