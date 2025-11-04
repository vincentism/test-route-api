import BaseLayout from '@/components/layout/BaseLayout';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import { getDictionary } from '@/lib/dictionaries';
import { getDeviceFromHeaders } from '@/lib/device-detection';
import { Locale } from '@/lib/i18n';
import { Metadata } from 'next';
import { headers } from 'next/headers';
import { getPlatformConfig } from '@/lib/app-config';
import { apiClient } from '@/lib/api-client';

interface TermsPageProps {
  params: Promise<{
    locale: Locale;
  }>;
}

// ISG revalidate time: 24 hours (static content)
export const revalidate = 86400;

// Generate page metadata
export async function generateMetadata({ params }: TermsPageProps): Promise<Metadata> {
  const { locale } = await params;
  
  // Get device info and platform config for SEO
  const headersList = await headers();
  const deviceInfo = getDeviceFromHeaders(headersList);
  const platformConfig = getPlatformConfig(deviceInfo);
  
  return {
    title: `Terms of Service - ${platformConfig.appName}`,
    description: `Terms of Service for ${platformConfig.appName}. Read our terms and conditions for using our novel reading platform.`,
    keywords: 'terms of service, terms and conditions, user agreement, service terms',
    openGraph: {
      title: `Terms of Service - ${platformConfig.appName}`,
      description: `Terms of Service for ${platformConfig.appName}. Read our terms and conditions for using our novel reading platform.`,
      url: `/${locale}/terms`,
      siteName: platformConfig.appName,
      images: [
        {
          url: `${process.env.NEXT_PUBLIC_BASE_URL}/${platformConfig.logo}`,
          width: 800,
          height: 600,
        },
      ],
      locale: locale,
      type: 'website',
    },
  };
}

export default async function TermsPage({ params }: TermsPageProps) {
  const { locale } = await params;

  // Get device info and platform config
  const headersList = await headers();
  const deviceInfo = getDeviceFromHeaders(headersList);
  const platformConfig = getPlatformConfig(deviceInfo);

  // Get translations and config data
  const [configResponse, homeListResponse, dictionary] = await Promise.all([
    apiClient.getConfig(),
    apiClient.getHomeList(),
    getDictionary(locale),
  ]);

  const config = configResponse.data;
  const homeList = homeListResponse.data;

  return (
    <BaseLayout deviceType={deviceInfo.type} dictionary={dictionary} platformConfig={platformConfig}>
      <Header 
        deviceType={deviceInfo.type} 
        locale={locale} 
        config={config} 
        homeList={homeList} 
        platformConfig={platformConfig} 
        dictionary={dictionary} 
      />
      
      <main className={`${deviceInfo.type === 'mobile' ? 'px-4 py-6' : 'max-w-4xl mx-auto px-6 py-12 pt-[100px]'}`}>
        <div className="bg-white rounded-lg shadow-sm">
          <div className={`${deviceInfo.type === 'mobile' ? 'p-6' : 'p-8'} prose prose-lg max-w-none`}>
            <div className="space-y-4">
              <h1 className="text-3xl font-bold mb-6 mt-4">Beletrystyka Terms of Service</h1>
              <p className="mb-4 leading-relaxed">Last Updated: November 3rd, 2025</p>
              <p className="mb-4 leading-relaxed">Welcome to Beletrystyka!</p>
              <p className="mb-4 leading-relaxed">These Terms of Service (&quot;Terms,&quot; &quot;Agreement&quot;) constitute a legally binding agreement between you and Beletrystyka, governing your access to and use of the Beletrystyka website located at <a href="http://beletrystyka.com/" target="_blank" rel="noopener noreferrer" className="text-blue-600 underline hover:text-blue-800">beletrystyka.com</a> and all related services, content, and features (collectively, the &quot;Service&quot;).</p>
              <p className="mb-4 leading-relaxed font-semibold">PLEASE READ THESE TERMS CAREFULLY. BY ACCESSING, REGISTERING FOR, OR USING THE SERVICE, YOU ACKNOWLEDGE THAT YOU HAVE READ, UNDERSTOOD, AND AGREE TO BE BOUND BY THESE TERMS AND OUR PRIVACY POLICY. IF YOU DO NOT AGREE TO THESE TERMS, YOU ARE EXPRESSLY PROHIBITED FROM USING THE SERVICE AND MUST DISCONTINUE USE IMMEDIATELY.</p>
              
              <hr className="my-8 border-t border-gray-300" />
              
              <h3 className="text-2xl font-bold mb-4 mt-8">1. Acceptance of Terms and Amendments</h3>
              <p className="mb-4 leading-relaxed">You become a user of the Service (&quot;User&quot;) upon your acceptance of these Terms. Beletrystyka reserves the right to modify these Terms at its sole discretion. We will notify you of material changes by posting the updated Terms on the website and updating the &quot;Last Updated&quot; date. Your continued use of the Service after such changes take effect constitutes your acceptance of the revised Terms. If you do not agree to the changes, you must stop using the Service and terminate your account as outlined below.</p>
              
              <hr className="my-8 border-t border-gray-300" />
              
              <h3 className="text-2xl font-bold mb-4 mt-8">2. Eligibility and Account Registration</h3>
              <p className="mb-4 leading-relaxed font-semibold">2.1. Eligibility</p>
              <p className="mb-4 leading-relaxed">You must be at least 13 years of age (or 16 in the European Economic Area) to use the Service. If you are under the age of 18, you represent that you have your parent or guardian&apos;s permission to use the Service and that they have read and agreed to these Terms on your behalf.</p>
              <p className="mb-4 leading-relaxed font-semibold">2.2. Account Registration</p>
              <p className="mb-4 leading-relaxed">To access certain features, you must register for an account. You agree to provide and maintain accurate, current, and complete information during the registration process.</p>
              <p className="mb-4 leading-relaxed font-semibold">2.3. Account Security</p>
              <p className="mb-4 leading-relaxed">You are solely responsible for safeguarding your account password and for all activities that occur under your account.</p>
              
              <hr className="my-8 border-t border-gray-300" />
              
              <h3 className="text-2xl font-bold mb-4 mt-8">3. User Responsibilities and Acceptable Use</h3>
              <p className="mb-4 leading-relaxed font-semibold">3.1. License Grant</p>
              <p className="mb-4 leading-relaxed">Subject to your compliance with these Terms, Beletrystyka grants you a limited, non-exclusive, non-transferable, non-sublicensable, and revocable license to access and use the Service for your personal, non-commercial use.</p>
              <p className="mb-4 leading-relaxed font-semibold">3.2. Prohibited Conduct</p>
              <p className="mb-4 leading-relaxed">You agree not to engage in any of the following activities:</p>
              <ul className="mb-6 pl-6 space-y-2">
                <li className="leading-relaxed">Use the Service for any illegal purpose or in violation of any local, state, national, or international law.</li>
                <li className="leading-relaxed">Harass, abuse, or harm another person, or post content that is threatening, defamatory, obscene, pornographic, incites violence, or is otherwise objectionable.</li>
                <li className="leading-relaxed">Infringe upon the intellectual property, privacy, or other rights of any third party.</li>
                <li className="leading-relaxed">Use automated scripts, bots, crawlers, or other means to scrape, data mine, or otherwise collect information from the Service.</li>
                <li className="leading-relaxed">Attempt to gain unauthorized access to, interfere with, damage, or disrupt any parts of the Service, the server on which the Service is stored, or any server, computer, or database connected to the Service.</li>
                <li className="leading-relaxed">Impersonate any person or entity or misrepresent your affiliation with a person or entity.</li>
                <li className="leading-relaxed">Share your account credentials or otherwise permit any third party to access your account.</li>
              </ul>
              
              <hr className="my-8 border-t border-gray-300" />
              
              <h3 className="text-2xl font-bold mb-4 mt-8">4. User-Generated Content</h3>
              <p className="mb-4 leading-relaxed font-semibold">4.1. Ownership and License</p>
              <p className="mb-4 leading-relaxed">You retain ownership of the content you create and post on the Service, such as comments, reviews, and original stories (&quot;User Content&quot;).</p>
              <p className="mb-4 leading-relaxed">By posting User Content, you grant Beletrystyka a worldwide, non-exclusive, royalty-free, sublicensable, and transferable license to use, reproduce, distribute, prepare derivative works of, display, and perform your User Content in connection with the Service and Beletrystyka&apos;s (and its successors&apos; and affiliates&apos;) business, including for promotion and redistribution of part or all of the Service.</p>
              <p className="mb-4 leading-relaxed font-semibold">4.2. Representations and Warranties</p>
              <p className="mb-4 leading-relaxed">You represent and warrant that you own or have the necessary licenses, rights, consents, and permissions to publish the User Content you submit and to grant the above license to Beletrystyka.</p>
              <p className="mb-4 leading-relaxed font-semibold">4.3. Content Moderation</p>
              <p className="mb-4 leading-relaxed">Beletrystyka reserves the right (but has no obligation) to monitor, screen, edit, or remove User Content at any time and for any reason, without prior notice.</p>
              
              <hr className="my-8 border-t border-gray-300" />
              
              <h3 className="text-2xl font-bold mb-4 mt-8">5. Intellectual Property Rights</h3>
              <p className="mb-4 leading-relaxed">The Service, including its entire contents, features, and functionality (including but not limited to all information, software, text, displays, images, video, and audio, and the design, selection, and arrangement thereof), are owned by Beletrystyka, its licensors, or other providers and are protected by international copyright, trademark, patent, trade secret, and other intellectual property or proprietary rights laws.</p>
              
              <hr className="my-8 border-t border-gray-300" />
              
              <h3 className="text-2xl font-bold mb-4 mt-8">6. Subscription Services, Payments, and Refunds</h3>
              <p className="mb-4 leading-relaxed font-semibold">6.1. Subscription Plans</p>
              <p className="mb-4 leading-relaxed">Beletrystyka may offer premium subscription plans (&quot;Subscription&quot;) that provide access to additional features, such as ad-free reading or exclusive content.</p>
              <p className="mb-4 leading-relaxed font-semibold">6.2. Billing and Auto-Renewal</p>
              <p className="mb-4 leading-relaxed">By purchasing a Subscription, you agree to the pricing and payment terms as displayed at the time of purchase. Subscriptions automatically renew at the end of each billing cycle unless you cancel auto-renewal at least 24 hours before the end of the current cycle. You can manage your Subscription and cancel auto-renewal in your Account Settings.</p>
              <p className="mb-4 leading-relaxed font-semibold">6.3. Refunds</p>
              <p className="mb-4 leading-relaxed">Payments for Subscriptions are non-refundable, except as required by applicable law or at our sole discretion. If you cancel your Subscription, you will retain access to the premium features until the end of your pre-paid billing period.</p>
              <p className="mb-4 leading-relaxed font-semibold">6.4. Price Changes</p>
              <p className="mb-4 leading-relaxed">We reserve the right to change Subscription fees. We will provide you with at least 30 days&apos; notice of any price changes. Your continued use of the Service after the price change becomes effective constitutes your agreement to pay the new amount.</p>
              
              <hr className="my-8 border-t border-gray-300" />
              
              <h3 className="text-2xl font-bold mb-4 mt-8">7. Third-Party Links and Services</h3>
              <p className="mb-4 leading-relaxed">The Service may contain links to third-party websites or services that are not owned or controlled by Beletrystyka. We have no control over, and assume no responsibility for, the content, privacy policies, or practices of any third-party sites or services. You acknowledge and agree that Beletrystyka shall not be responsible or liable, directly or indirectly, for any damage or loss caused or alleged to be caused by or in connection with the use of any such content, goods, or services available on or through any such third-party sites or services.</p>
              
              <hr className="my-8 border-t border-gray-300" />
              
              <h3 className="text-2xl font-bold mb-4 mt-8">8. Disclaimer of Warranties</h3>
              <p className="mb-4 leading-relaxed">YOUR USE OF THE SERVICE IS AT YOUR SOLE RISK. THE SERVICE IS PROVIDED ON AN &quot;AS IS&quot; AND &quot;AS AVAILABLE&quot; BASIS. BELETRYSTYKA EXPRESSLY DISCLAIMS ALL WARRANTIES OF ANY KIND, WHETHER EXPRESS OR IMPLIED, INCLUDING, BUT NOT LIMITED TO THE IMPLIED WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE, AND NON-INFRINGEMENT.</p>
              
              <hr className="my-8 border-t border-gray-300" />
              
              <h3 className="text-2xl font-bold mb-4 mt-8">9. Limitation of Liability</h3>
              <p className="mb-4 leading-relaxed">TO THE FULLEST EXTENT PERMITTED BY APPLICABLE LAW, IN NO EVENT SHALL BELETRYSTYKA, ITS OFFICERS, DIRECTORS, EMPLOYEES, OR AGENTS, BE LIABLE TO YOU FOR ANY DIRECT, INDIRECT, INCIDENTAL, SPECIAL, PUNITIVE, OR CONSEQUENTIAL DAMAGES WHATSOEVER, INCLUDING LOSS OF PROFITS, DATA, USE, GOODWILL, OR OTHER INTANGIBLE LOSSES, RESULTING FROM YOUR ACCESS TO OR USE OF OR INABILITY TO ACCESS OR USE THE SERVICE.</p>
              
              <hr className="my-8 border-t border-gray-300" />
              
              <h3 className="text-2xl font-bold mb-4 mt-8">10. Indemnification</h3>
              <p className="mb-4 leading-relaxed">You agree to defend, indemnify, and hold harmless Beletrystyka and its affiliates, licensors, and service providers, and its and their respective officers, directors, employees, and agents from and against any claims, liabilities, damages, judgments, awards, losses, costs, expenses, or fees (including reasonable attorneys&apos; fees) arising out of or relating to your violation of these Terms or your use of the Service.</p>
              
              <hr className="my-8 border-t border-gray-300" />
              
              <h3 className="text-2xl font-bold mb-4 mt-8">11. Termination</h3>
              <p className="mb-4 leading-relaxed font-semibold">11.1. Termination by You</p>
              <p className="mb-4 leading-relaxed">You may terminate these Terms at any time by permanently discontinuing your use of the Service and deleting your account.</p>
              <p className="mb-4 leading-relaxed font-semibold">11.2. Termination by Us</p>
              <p className="mb-4 leading-relaxed">We may suspend or terminate your account or your access to the Service immediately, without prior notice or liability, if you breach these Terms. Upon termination, your right to use the Service will cease immediately.</p>
              
              <hr className="my-8 border-t border-gray-300" />
              
              <h3 className="text-2xl font-bold mb-4 mt-8">12. Governing Law and Dispute Resolution</h3>
              <p className="mb-4 leading-relaxed font-semibold">12.1. Governing Law</p>
              <p className="mb-4 leading-relaxed">These Terms shall be governed by and construed in accordance with the laws of the State of Delaware, United States, without regard to its conflict of law principles.</p>
              <p className="mb-4 leading-relaxed font-semibold">12.2. Binding Arbitration</p>
              <p className="mb-4 leading-relaxed">Any dispute, controversy, or claim arising out of or relating to these Terms shall be settled by binding arbitration in the State of Delaware in accordance with the rules of the American Arbitration Association. Judgment on the award rendered by the arbitrator(s) may be entered in any court having jurisdiction thereof.</p>
              
              <hr className="my-8 border-t border-gray-300" />
              
              <h3 className="text-2xl font-bold mb-4 mt-8">13. Miscellaneous</h3>
              <p className="mb-4 leading-relaxed font-semibold">13.1. Entire Agreement</p>
              <p className="mb-4 leading-relaxed">These Terms, together with our Privacy Policy, constitute the entire and exclusive understanding and agreement between you and Beletrystyka regarding the Service.</p>
              <p className="mb-4 leading-relaxed">We may modify these Terms from time to time. If we make material changes, we will notify you by posting the revised Terms on the website and updating the &quot;Last Updated&quot; date. Your continued use of the Service after the effective date of the revised Terms constitutes your acceptance of the changes.</p>
              <p className="mb-4 leading-relaxed font-semibold">13.2. Severability</p>
              <p className="mb-4 leading-relaxed">If any provision of these Terms is held to be invalid or unenforceable, the remaining provisions will remain in full force and effect.</p>
              
              <hr className="my-8 border-t border-gray-300" />
              
              <h3 className="text-2xl font-bold mb-4 mt-8">14. Contact Us</h3>
              <p className="mb-4 leading-relaxed">If you have any questions about these Terms, please contact us at:</p>
              <p className="mb-4 leading-relaxed">Email: beletrystyka@outlook.com</p>
            </div>
          </div>
        </div>
      </main>

      <Footer 
        deviceType={deviceInfo.type} 
        dictionary={dictionary} 
        locale={locale}
        platformConfig={platformConfig}
      />
    </BaseLayout>
  );
}