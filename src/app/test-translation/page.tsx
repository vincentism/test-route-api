'use client';

import { useTranslation } from '@/hooks/useTranslation';

export default function TestTranslationPage() {
    const { t, isLoading, locale } = useTranslation();

    return (
        <div className="min-h-screen bg-gray-50 py-8">
            <div className="max-w-4xl mx-auto px-4">
                <h1 className="text-3xl font-bold text-gray-900 mb-8">Translation Test Page</h1>

                <div className="bg-white rounded-lg shadow p-6 space-y-4">
                    <div className="flex items-center space-x-4">
                        <span className="font-semibold">Current Locale:</span>
                        <span className="px-2 py-1 bg-blue-100 text-blue-800 rounded">{locale}</span>
                    </div>

                    <div className="flex items-center space-x-4">
                        <span className="font-semibold">Loading:</span>
                        <span className={`px-2 py-1 rounded ${isLoading ? 'bg-yellow-100 text-yellow-800' : 'bg-green-100 text-green-800'}`}>
                            {isLoading ? 'Yes' : 'No'}
                        </span>
                    </div>

                    <div className="space-y-2">
                        <h2 className="text-xl font-semibold text-gray-700">Translation Tests:</h2>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="p-4 border rounded">
                                <div className="font-medium text-gray-600">Key: header.stories</div>
                                <div className="text-lg">{isLoading ? 'Loading...' : t('header.stories')}</div>
                            </div>

                            <div className="p-4 border rounded">
                                <div className="font-medium text-gray-600">Key: header.categories</div>
                                <div className="text-lg">{isLoading ? 'Loading...' : t('header.categories')}</div>
                            </div>

                            <div className="p-4 border rounded">
                                <div className="font-medium text-gray-600">Key: header.language</div>
                                <div className="text-lg">{isLoading ? 'Loading...' : t('header.language')}</div>
                            </div>

                            <div className="p-4 border rounded">
                                <div className="font-medium text-gray-600">Key: site.name</div>
                                <div className="text-lg">{isLoading ? 'Loading...' : t('site.name')}</div>
                            </div>

                            <div className="p-4 border rounded">
                                <div className="font-medium text-gray-600">Key: navigation.home</div>
                                <div className="text-lg">{isLoading ? 'Loading...' : t('navigation.home')}</div>
                            </div>

                            <div className="p-4 border rounded">
                                <div className="font-medium text-gray-600">Key: common.loading</div>
                                <div className="text-lg">{isLoading ? 'Loading...' : t('common.loading')}</div>
                            </div>
                        </div>
                    </div>

                    <div className="mt-6 p-4 bg-gray-100 rounded">
                        <h3 className="font-semibold text-gray-700 mb-2">Instructions:</h3>
                        <ul className="text-sm text-gray-600 space-y-1">
                            <li>• Visit <code>/en</code> for English translations</li>
                            <li>• Visit <code>/pl</code> for Polish translations</li>
                            <li>• Check if translations load correctly and fallback to keys if missing</li>
                        </ul>
                    </div>
                </div>
            </div>
        </div>
    );
}
