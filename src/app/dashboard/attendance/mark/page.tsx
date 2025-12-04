'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Home, ChevronRight, QrCode, Keyboard, MapPin, Loader2, Download } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { QRCodeSVG } from 'qrcode.react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { FloatLabelInput } from '@/components/ui/float-label-input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { AttendanceSuccessModal } from '@/components/attendance/attendance-success-modal';
import { RecentAttendanceList } from '@/components/attendance/recent-attendance-list';
import { useAuthStore } from '@/stores/auth-store';
import {
  useMarkAttendance,
  useValidateAttendanceCode,
  useRecentAttendance,
  useCurrentLocation,
  useAttendanceOverview,
} from '@/hooks/use-attendance';
import { encryptQRData } from '@/lib/qr-encryption';
import { toast } from 'sonner';

/**
 * Mark Attendance Page
 * Students display their QR code for lecturers to scan, or enter manual code
 */
export default function MarkAttendancePage() {
  const router = useRouter();
  const { user } = useAuthStore();
  const [activeTab, setActiveTab] = useState<'qr' | 'manual'>('qr');
  const [manualCode, setManualCode] = useState('');
  const [selectedModule, setSelectedModule] = useState<string>('');
  const [qrTimestamp, setQrTimestamp] = useState<Date>(new Date());
  const [encryptedQRData, setEncryptedQRData] = useState<string>('');
  const [secondsUntilRefresh, setSecondsUntilRefresh] = useState<number>(15);
  const [currentLocation, setCurrentLocation] = useState<{
    latitude: number;
    longitude: number;
  } | null>(null);
  const [locationStatus, setLocationStatus] = useState<'checking' | 'granted' | 'denied'>('checking');
  const [successData, setSuccessData] = useState<any>(null);

  const { mutate: markAttendance, isPending: isMarkingAttendance } = useMarkAttendance();
  const { mutate: validateCode } = useValidateAttendanceCode();
  const { data: recentAttendance, isLoading: isLoadingRecent } = useRecentAttendance();
  const { data: attendanceData } = useAttendanceOverview();
  const { getLocation } = useCurrentLocation();

  // Get current location on mount
  useEffect(() => {
    const fetchLocation = async () => {
      const location = await getLocation();
      if (location) {
        setCurrentLocation(location);
        setLocationStatus('granted');
      } else {
        setLocationStatus('denied');
        toast.error('Location access is required to mark attendance');
      }
    };

    fetchLocation();
  }, [getLocation]);

  // Auto-select first module if available
  useEffect(() => {
    if (attendanceData?.moduleAttendance && attendanceData.moduleAttendance.length > 0 && !selectedModule) {
      setSelectedModule(attendanceData.moduleAttendance[0].moduleCode);
    }
  }, [attendanceData, selectedModule]);

  // Generate and encrypt QR code data whenever timestamp or module changes
  useEffect(() => {
    if (!user?.studentId || !selectedModule || !attendanceData) {
      setEncryptedQRData('');
      return;
    }

    const qrData = {
      studentId: user.studentId,
      moduleCode: selectedModule,
      semester: attendanceData.semester,
      timestamp: qrTimestamp.toISOString(),
    };

    // Encrypt the data and store it (this only happens when dependencies change)
    const encrypted = encryptQRData(qrData);
    setEncryptedQRData(encrypted);
  }, [user?.studentId, selectedModule, attendanceData?.semester, qrTimestamp]);

  // QR code auto-refresh every 15 seconds
  useEffect(() => {
    // Countdown timer (updates every second)
    const countdownInterval = setInterval(() => {
      setSecondsUntilRefresh((prev) => {
        if (prev <= 1) {
          return 15;
        }
        return prev - 1;
      });
    }, 1000);

    // QR refresh timer (regenerates every 15 seconds)
    const refreshInterval = setInterval(() => {
      setQrTimestamp(new Date());
      setSecondsUntilRefresh(15);
    }, 15000);

    return () => {
      clearInterval(countdownInterval);
      clearInterval(refreshInterval);
    };
  }, []);

  // Download QR code as image
  const handleDownloadQR = () => {
    const svg = document.getElementById('student-qr-code');
    if (!svg) return;

    const svgData = new XMLSerializer().serializeToString(svg);
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    const img = new Image();

    img.onload = () => {
      canvas.width = img.width;
      canvas.height = img.height;
      ctx?.drawImage(img, 0, 0);
      const pngFile = canvas.toDataURL('image/png');

      const downloadLink = document.createElement('a');
      downloadLink.download = `attendance-qr-${user?.studentId}-${selectedModule}.png`;
      downloadLink.href = pngFile;
      downloadLink.click();

      toast.success('QR code downloaded successfully');
    };

    img.src = 'data:image/svg+xml;base64,' + btoa(svgData);
  };

  // Handle manual code submission
  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!manualCode.trim()) {
      toast.error('Please enter an attendance code');
      return;
    }
    handleSubmitCode(manualCode.trim());
  };

  // Submit attendance code
  const handleSubmitCode = async (code: string) => {
    if (!currentLocation) {
      toast.error('Location access is required. Please enable location services.');
      return;
    }

    markAttendance(
      {
        code,
        location: currentLocation,
        timestamp: new Date().toISOString(),
      },
      {
        onSuccess: (response) => {
          if (response.success && response.attendance) {
            setSuccessData(response.attendance);
            setManualCode('');
          }
        },
      }
    );
  };

  // Handle success modal close
  const handleSuccessClose = () => {
    setSuccessData(null);
  };

  // Handle mark another
  const handleMarkAnother = () => {
    setSuccessData(null);
    setManualCode('');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-blue-50 to-gray-50 p-4 lg:p-8">
      <div className="mx-auto max-w-4xl space-y-6">
        {/* Breadcrumbs */}
        <nav className="flex items-center gap-2 text-sm text-gray-600">
          <Home className="h-4 w-4" />
          <ChevronRight className="h-4 w-4" />
          <span>Dashboard</span>
          <ChevronRight className="h-4 w-4" />
          <button
            onClick={() => router.push('/dashboard/attendance')}
            className="hover:text-gray-900"
          >
            Attendance
          </button>
          <ChevronRight className="h-4 w-4" />
          <span className="font-medium text-gray-900">Mark Attendance</span>
        </nav>

        {/* Page Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
        >
          <h1 className="text-3xl font-bold text-gray-900">Mark Attendance</h1>
          <p className="mt-1 text-gray-600">
            Show your QR code to your lecturer or enter the attendance code
          </p>
        </motion.div>

        {/* Location Status */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.3, delay: 0.1 }}
        >
          <Card className="p-4">
            <div className="flex items-center gap-3">
              <div
                className={`rounded-full p-2 ${
                  locationStatus === 'granted'
                    ? 'bg-green-100'
                    : locationStatus === 'denied'
                    ? 'bg-red-100'
                    : 'bg-gray-100'
                }`}
              >
                {locationStatus === 'checking' ? (
                  <Loader2 className="h-5 w-5 animate-spin text-gray-600" />
                ) : (
                  <MapPin
                    className={`h-5 w-5 ${
                      locationStatus === 'granted'
                        ? 'text-green-600'
                        : 'text-red-600'
                    }`}
                  />
                )}
              </div>
              <div className="flex-1">
                <p className="text-sm font-medium text-gray-900">
                  {locationStatus === 'checking' && 'Checking location...'}
                  {locationStatus === 'granted' && 'Location access granted'}
                  {locationStatus === 'denied' && 'Location access denied'}
                </p>
                <p className="text-xs text-muted-foreground">
                  {locationStatus === 'granted' &&
                    currentLocation &&
                    `Lat: ${currentLocation.latitude.toFixed(4)}, Lng: ${currentLocation.longitude.toFixed(4)}`}
                  {locationStatus === 'denied' &&
                    'Please enable location services to mark attendance'}
                  {locationStatus === 'checking' && 'Requesting location permission...'}
                </p>
              </div>
            </div>
          </Card>
        </motion.div>

        {/* Main Content */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.2 }}
          className="grid grid-cols-1 gap-6 lg:grid-cols-3"
        >
          {/* Mark Attendance Section */}
          <div className="lg:col-span-2">
            <Card className="p-6">
              <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as 'qr' | 'manual')}>
                <TabsList className="grid w-full grid-cols-2">
                  <TabsTrigger value="qr" className="gap-2">
                    <QrCode className="h-4 w-4" />
                    Show My QR Code
                  </TabsTrigger>
                  <TabsTrigger value="manual" className="gap-2">
                    <Keyboard className="h-4 w-4" />
                    Manual Entry
                  </TabsTrigger>
                </TabsList>

                {/* QR Code Tab */}
                <TabsContent value="qr" className="mt-6">
                  <div className="space-y-4">
                    <div className="text-center">
                      <h3 className="text-lg font-semibold text-gray-900">
                        Your Attendance QR Code
                      </h3>
                      <p className="mt-2 text-sm text-muted-foreground">
                        Select a module and show this QR code to your lecturer
                      </p>
                    </div>

                    {/* Module Selector */}
                    <div className="space-y-2">
                      <label className="text-sm font-medium text-gray-700">
                        Select Module
                      </label>
                      <Select value={selectedModule} onValueChange={setSelectedModule}>
                        <SelectTrigger className="w-full">
                          <SelectValue placeholder="Choose a module" />
                        </SelectTrigger>
                        <SelectContent>
                          {attendanceData?.moduleAttendance && attendanceData.moduleAttendance.length > 0 ? (
                            attendanceData.moduleAttendance.map((module) => (
                              <SelectItem key={module.moduleCode} value={module.moduleCode}>
                                {module.moduleCode} - {module.moduleName}
                              </SelectItem>
                            ))
                          ) : (
                            <SelectItem value="none" disabled>
                              No modules available
                            </SelectItem>
                          )}
                        </SelectContent>
                      </Select>
                    </div>

                    {/* QR Code Display */}
                    <div className="flex flex-col items-center justify-center rounded-lg border-2 border-dashed border-gray-300 bg-white p-8">
                      {user?.studentId && selectedModule && attendanceData && encryptedQRData ? (
                        <>
                          <div className="relative rounded-lg bg-white p-4 shadow-lg">
                            <QRCodeSVG
                              id="student-qr-code"
                              value={encryptedQRData}
                              size={256}
                              level="H"
                              includeMargin={true}
                              imageSettings={{
                                src: '/logo.png',
                                height: 50,
                                width: 50,
                                excavate: true,
                              }}
                            />
                            {/* Refresh countdown indicator */}
                            <div className="absolute -top-2 -right-2 flex h-10 w-10 items-center justify-center rounded-full bg-blue-600 text-white shadow-lg">
                              <span className="text-xs font-bold">{secondsUntilRefresh}s</span>
                            </div>
                          </div>
                          <div className="mt-4 text-center space-y-1">
                            <p className="text-lg font-bold text-gray-900">
                              {user.firstName} {user.surname}
                            </p>
                            <p className="text-sm font-mono text-gray-600">
                              {user.studentId}
                            </p>
                            <p className="text-xs text-muted-foreground">
                              {selectedModule} • {attendanceData.semester}
                            </p>
                            <p className="text-xs text-gray-400">
                              Generated: {qrTimestamp.toLocaleTimeString()}
                            </p>
                            <div className="flex items-center justify-center gap-1 mt-2">
                              <div className="h-1.5 w-1.5 rounded-full bg-green-500 animate-pulse"></div>
                              <p className="text-xs text-green-600 font-medium">
                                Auto-refreshing every 15s
                              </p>
                            </div>
                          </div>
                        </>
                      ) : (
                        <div className="text-center">
                          <Loader2 className="mx-auto h-12 w-12 animate-spin text-gray-400" />
                          <p className="mt-2 text-sm text-muted-foreground">
                            {!user?.studentId && 'Loading student information...'}
                            {user?.studentId && !selectedModule && 'Please select a module'}
                            {user?.studentId && selectedModule && !attendanceData && 'Loading module data...'}
                            {user?.studentId && selectedModule && attendanceData && !encryptedQRData && 'Generating QR code...'}
                          </p>
                        </div>
                      )}
                    </div>

                    <Button
                      onClick={handleDownloadQR}
                      variant="outline"
                      className="w-full gap-2"
                      size="lg"
                      disabled={!encryptedQRData}
                    >
                      <Download className="h-5 w-5" />
                      Download QR Code
                    </Button>
                  </div>
                </TabsContent>

                {/* Manual Entry Tab */}
                <TabsContent value="manual" className="mt-6">
                  <form onSubmit={handleManualSubmit} className="space-y-4">
                    <div className="text-center">
                      <div className="mx-auto mb-4 flex h-32 w-32 items-center justify-center rounded-full bg-purple-50">
                        <Keyboard className="h-16 w-16 text-purple-600" />
                      </div>
                      <h3 className="text-lg font-semibold text-gray-900">
                        Enter Attendance Code
                      </h3>
                      <p className="mt-2 text-sm text-muted-foreground">
                        Enter the attendance code provided by your lecturer
                      </p>
                    </div>

                    <FloatLabelInput
                      label="Attendance Code"
                      value={manualCode}
                      onChange={setManualCode}
                      placeholder="e.g., ABC123XYZ"
                      required
                      className="text-center text-lg font-mono uppercase"
                      disabled={isMarkingAttendance}
                    />

                    <Button
                      type="submit"
                      disabled={
                        locationStatus !== 'granted' ||
                        !manualCode.trim() ||
                        isMarkingAttendance
                      }
                      className="w-full gap-2"
                      size="lg"
                    >
                      {isMarkingAttendance ? (
                        <>
                          <Loader2 className="h-5 w-5 animate-spin" />
                          Marking Attendance...
                        </>
                      ) : (
                        <>
                          <Keyboard className="h-5 w-5" />
                          Submit Code
                        </>
                      )}
                    </Button>
                  </form>
                </TabsContent>
              </Tabs>
            </Card>
          </div>

          {/* Recent Attendance Sidebar */}
          <div className="lg:col-span-1">
            <RecentAttendanceList
              data={recentAttendance}
              isLoading={isLoadingRecent}
              limit={5}
            />
          </div>
        </motion.div>

        {/* Instructions */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.3 }}
        >
          <Card className="border-blue-200 bg-blue-50/50 p-6">
            <h3 className="mb-4 text-lg font-semibold text-gray-900">
              Important Information
            </h3>
            <ul className="space-y-2 text-sm text-gray-700">
              <li className="flex items-start gap-2">
                <span className="mt-0.5 flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-full bg-blue-100 text-xs font-semibold text-blue-600">
                  1
                </span>
                <span>
                  Show your QR code to your lecturer during class time
                </span>
              </li>
              <li className="flex items-start gap-2">
                <span className="mt-0.5 flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-full bg-blue-100 text-xs font-semibold text-blue-600">
                  2
                </span>
                <span>
                  The lecturer will scan your QR code using their mobile app
                </span>
              </li>
              <li className="flex items-start gap-2">
                <span className="mt-0.5 flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-full bg-blue-100 text-xs font-semibold text-blue-600">
                  3
                </span>
                <span>
                  Alternatively, you can enter the manual attendance code provided
                </span>
              </li>
              <li className="flex items-start gap-2">
                <span className="mt-0.5 flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-full bg-blue-100 text-xs font-semibold text-blue-600">
                  4
                </span>
                <span>
                  Download your QR code to save it for offline access
                </span>
              </li>
            </ul>
          </Card>
        </motion.div>
      </div>

      {/* Success Modal */}
      <AttendanceSuccessModal
        isOpen={!!successData}
        onClose={handleSuccessClose}
        data={successData}
        onMarkAnother={handleMarkAnother}
        autoDismiss={true}
        dismissTimeout={5000}
      />
    </div>
  );
}
