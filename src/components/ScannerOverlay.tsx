import React, { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { BrowserMultiFormatReader, BarcodeFormat, DecodeHintType } from '@zxing/library';
import {
  Camera,
  CheckCircle2,
  Clock,
  Sparkles,
  Volume2,
  VolumeX,
  Play,
  RotateCcw,
  Search,
  ShieldAlert,
} from 'lucide-react';
import { Student, AttendanceRecord, SubjectPeriodConfig, SchoolSettings } from '../types';
import { soundFX } from '../utils/audio';
import { UserAvatar } from './UserAvatar';

interface ScannerOverlayProps {
  students: Student[];
  attendanceRecords: AttendanceRecord[];
  config: SubjectPeriodConfig;
  settings: SchoolSettings;
  onRecordAttendance: (record: AttendanceRecord) => void;
  onNotify: (type: 'success' | 'warning' | 'danger' | 'info', title: string, message: string) => void;
}

export const ScannerOverlay: React.FC<ScannerOverlayProps> = ({
  students,
  attendanceRecords,
  config,
  settings,
  onRecordAttendance,
  onNotify,
}) => {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const codeReaderRef = useRef<BrowserMultiFormatReader | null>(null);
  const lastScannedRef = useRef<{ code: string; time: number } | null>(null);
  
  const [isCameraActive, setIsCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [manualInput, setManualInput] = useState('');
  const [soundOn, setSoundOn] = useState(settings.soundEnabled);
  
  // Confirmation card state
  const [scannedResult, setScannedResult] = useState<{
    student: Student;
    status: 'Present' | 'Late';
    timeStr: string;
  } | null>(null);

  const [isProcessing, setIsProcessing] = useState(false);

  // Core Barcode Processor
  const processBarcodeScan = useCallback((barcode: string) => {
    if (isProcessing) return;
    const cleanBarcode = barcode.trim().toUpperCase();
    if (!cleanBarcode) return;

    // Prevent repeated scan triggers of same code within 2.5 seconds
    const nowTs = Date.now();
    if (lastScannedRef.current && lastScannedRef.current.code === cleanBarcode && (nowTs - lastScannedRef.current.time) < 2500) {
      return;
    }
    lastScannedRef.current = { code: cleanBarcode, time: nowTs };

    setIsProcessing(true);

    // 1. Search student in database
    const foundStudent = students.find(s => s.barcode.toUpperCase() === cleanBarcode || s.id.toUpperCase() === cleanBarcode);

    if (!foundStudent) {
      soundFX.playError(soundOn);
      onNotify('danger', '❌ Student Not Found', `No registered student matches barcode: ${cleanBarcode}`);
      setTimeout(() => setIsProcessing(false), 1500);
      return;
    }

    // 2. Check for duplicate scan today for this class, subject & period
    const todayStr = new Date().toISOString().split('T')[0];
    const isDuplicate = attendanceRecords.some(
      r =>
        r.studentId === foundStudent.id &&
        r.date === todayStr &&
        r.subject === config.subject &&
        r.period === config.period
    );

    if (isDuplicate) {
      soundFX.playError(soundOn);
      onNotify('warning', '⚠ Attendance Already Recorded Today', `${foundStudent.name} (${foundStudent.id}) has already scanned for ${config.subject} - ${config.period}`);
      setTimeout(() => setIsProcessing(false), 1500);
      return;
    }

    // 3. Determine Attendance Status (Present vs Late)
    const now = new Date();
    const timeStr = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: true });

    // Parse config end time (e.g. "09:05")
    const [endHours, endMins] = config.endTime.split(':').map(Number);
    const endTimeToday = new Date();
    endTimeToday.setHours(endHours, endMins, 0, 0);

    const isLate = now > endTimeToday;
    const status: 'Present' | 'Late' = isLate ? 'Late' : 'Present';

    // 4. Play Audio Feedback
    if (status === 'Present') {
      soundFX.playSuccess(soundOn);
      onNotify('success', 'Attendance Recorded', `${foundStudent.name} marked PRESENT at ${timeStr}`);
    } else {
      soundFX.playWarning(soundOn);
      onNotify('warning', 'Late Entry Recorded', `${foundStudent.name} marked LATE at ${timeStr}`);
    }

    // 5. Create Record
    const newRecord: AttendanceRecord = {
      id: `att-${Date.now()}`,
      studentId: foundStudent.id,
      studentName: foundStudent.name,
      class: foundStudent.class,
      section: foundStudent.section,
      rollNumber: foundStudent.rollNumber,
      photoUrl: foundStudent.photoUrl,
      date: todayStr,
      time: timeStr,
      status: status,
      subject: config.subject,
      period: config.period,
      timestamp: Date.now(),
    };

    onRecordAttendance(newRecord);

    // 6. Show Pop Confirmation Card
    setScannedResult({
      student: foundStudent,
      status,
      timeStr,
    });

    // Auto return to scanner mode after 2.2 seconds
    setTimeout(() => {
      setScannedResult(null);
      setIsProcessing(false);
    }, 2200);
  }, [students, attendanceRecords, config, soundOn, onRecordAttendance, onNotify, isProcessing]);

  // Stop camera stream safely
  const stopCamera = useCallback(() => {
    if (codeReaderRef.current) {
      try {
        codeReaderRef.current.reset();
      } catch (err) {
        console.warn('Error resetting ZXing reader:', err);
      }
      codeReaderRef.current = null;
    }

    if (videoRef.current && videoRef.current.srcObject) {
      const stream = videoRef.current.srcObject as MediaStream;
      stream.getTracks().forEach(track => track.stop());
      videoRef.current.srcObject = null;
    }
    setIsCameraActive(false);
  }, []);

  // Initialize ZXing Camera Scanner
  const startCamera = useCallback(async () => {
    setCameraError(null);
    stopCamera();

    if (!videoRef.current) return;

    try {
      const hints = new Map();
      hints.set(DecodeHintType.POSSIBLE_FORMATS, [
        BarcodeFormat.CODE_128,
        BarcodeFormat.CODE_39,
        BarcodeFormat.EAN_13,
        BarcodeFormat.UPC_A,
        BarcodeFormat.QR_CODE,
      ]);

      const codeReader = new BrowserMultiFormatReader(hints);
      codeReaderRef.current = codeReader;

      const constraints: MediaStreamConstraints = {
        video: { facingMode: { ideal: 'environment' }, width: { ideal: 1280 }, height: { ideal: 720 } },
      };

      try {
        await codeReader.decodeFromConstraints(constraints, videoRef.current, (result, err) => {
          if (result) {
            processBarcodeScan(result.getText());
          }
        });
        setIsCameraActive(true);
      } catch {
        // Fallback constraints for standard webcams
        await codeReader.decodeFromConstraints({ video: true }, videoRef.current, (result, err) => {
          if (result) {
            processBarcodeScan(result.getText());
          }
        });
        setIsCameraActive(true);
      }
    } catch (err) {
      console.warn('ZXing Camera access error:', err);
      setCameraError('Webcam feed unavailable or permission denied. Ensure camera permissions are granted in browser bar, or use the interactive simulator triggers on the right.');
      setIsCameraActive(false);
    }
  }, [processBarcodeScan, stopCamera]);

  useEffect(() => {
    const timer = setTimeout(() => {
      startCamera();
    }, 150);
    return () => {
      clearTimeout(timer);
      stopCamera();
    };
  }, [startCamera, stopCamera]);

  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (manualInput) {
      processBarcodeScan(manualInput);
      setManualInput('');
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Banner & Timeframe Rules */}
      <div className="bg-[#111827] border border-gray-800 rounded-[20px] p-4 flex flex-wrap items-center justify-between gap-4 shadow-xl">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-[14px] bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
            <Clock className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-white">Live Barcode Attendance Window</h3>
            <p className="text-xs text-gray-400">
              {config.className} ({config.section}) • {config.subject} • {config.period}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-4 text-xs">
          <div className="bg-[#0B1220] border border-gray-800 rounded-[12px] px-3 py-1.5 flex items-center gap-2">
            <span className="text-gray-400">Window:</span>
            <span className="font-mono text-emerald-400 font-semibold">{config.startTime} – {config.endTime}</span>
          </div>

          <button
            onClick={() => setSoundOn(!soundOn)}
            className={`p-2 rounded-[12px] border transition-all ${
              soundOn ? 'bg-emerald-500/10 border-emerald-500/40 text-emerald-400' : 'bg-gray-800 border-gray-700 text-gray-400'
            }`}
            title="Toggle Sound Effects"
          >
            {soundOn ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Main Scanner Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Cols: Live Camera Scanner Frame */}
        <div className="lg:col-span-2 bg-[#111827] border border-gray-800 rounded-[24px] p-6 shadow-2xl relative overflow-hidden flex flex-col items-center justify-center min-h-[420px]">
          {/* Camera Viewport */}
          <div className="relative w-full max-w-xl aspect-video rounded-[20px] overflow-hidden bg-[#0B1220] border-2 border-gray-800 shadow-inner flex items-center justify-center">
            {/* Native Video Feed */}
            <video
              ref={videoRef}
              autoPlay
              playsInline
              muted
              className={`w-full h-full object-cover ${isCameraActive ? 'block' : 'hidden'}`}
            />

            {!isCameraActive && (
              <div className="absolute inset-0 flex flex-col items-center justify-center p-6 space-y-3 bg-[#0B1220]/95 z-20 text-center">
                <Camera className="w-12 h-12 text-gray-600 mx-auto animate-pulse" />
                <p className="text-xs text-gray-400 max-w-xs mx-auto">
                  {cameraError || 'Webcam feed inactive. Click start or use the interactive simulator triggers on the right.'}
                </p>
                <button
                  onClick={startCamera}
                  className="py-2 px-4 bg-emerald-500 hover:bg-emerald-400 text-[#0B1220] font-bold rounded-[12px] text-xs inline-flex items-center gap-2 transition-all shadow-lg shadow-emerald-500/20"
                >
                  <Play className="w-3.5 h-3.5" />
                  <span>Start Camera</span>
                </button>
              </div>
            )}

            {/* Green Animated Scanner Overlay Box */}
            {isCameraActive && (
              <div className="absolute inset-0 flex items-center justify-center pointer-events-none p-6 z-10">
                <div className="relative w-72 h-44 border-2 border-emerald-500/80 rounded-[18px] shadow-[0_0_30px_rgba(34,197,94,0.3)] bg-emerald-500/5">
                  {/* Four Corner Accents */}
                  <div className="absolute -top-1 -left-1 w-5 h-5 border-t-4 border-l-4 border-emerald-400 rounded-tl-lg" />
                  <div className="absolute -top-1 -right-1 w-5 h-5 border-t-4 border-r-4 border-emerald-400 rounded-tr-lg" />
                  <div className="absolute -bottom-1 -left-1 w-5 h-5 border-b-4 border-l-4 border-emerald-400 rounded-bl-lg" />
                  <div className="absolute -bottom-1 -right-1 w-5 h-5 border-b-4 border-r-4 border-emerald-400 rounded-br-lg" />

                  {/* Moving Animated Green Laser Line */}
                  <motion.div
                    animate={{ y: [0, 160, 0] }}
                    transition={{ repeat: Infinity, duration: 2, ease: 'easeInOut' }}
                    className="w-full h-1 bg-gradient-to-r from-transparent via-emerald-400 to-transparent shadow-[0_0_12px_#22c55e]"
                  />

                  <span className="absolute -bottom-7 left-1/2 -translate-x-1/2 text-[11px] font-mono font-semibold text-emerald-400 bg-[#0B1220]/90 px-3 py-0.5 rounded-full border border-emerald-500/30 whitespace-nowrap shadow-md">
                    Scan Student ID Card
                  </span>
                </div>
              </div>
            )}

            {/* POPUP CONFIRMATION CARD OVERLAY */}
            <AnimatePresence>
              {scannedResult && (
                <motion.div
                  initial={{ opacity: 0, y: 60, scale: 0.85 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -40, scale: 0.9 }}
                  transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                  className="absolute inset-4 z-30 bg-[#111827]/98 border-2 border-emerald-500 rounded-[20px] p-6 shadow-2xl backdrop-blur-xl flex flex-col items-center justify-center text-center"
                >
                  {/* Glowing Animated Checkmark */}
                  <motion.div
                    initial={{ scale: 0, rotate: -45 }}
                    animate={{ scale: [0, 1.3, 1], rotate: 0 }}
                    transition={{ duration: 0.4, ease: 'backOut' }}
                    className={`w-16 h-16 rounded-full flex items-center justify-center mb-3 shadow-xl ${
                      scannedResult.status === 'Present'
                        ? 'bg-emerald-500/20 text-emerald-400 border-2 border-emerald-500 shadow-emerald-500/20'
                        : 'bg-amber-500/20 text-amber-400 border-2 border-amber-500 shadow-amber-500/20'
                    }`}
                  >
                    <CheckCircle2 className="w-10 h-10" />
                  </motion.div>

                  <span
                    className={`text-xs font-extrabold uppercase tracking-wider px-3 py-1 rounded-full mb-2 ${
                      scannedResult.status === 'Present'
                        ? 'bg-emerald-500 text-[#0B1220]'
                        : 'bg-amber-500 text-[#0B1220]'
                    }`}
                  >
                    {scannedResult.status} ATTENDANCE CONFIRMED
                  </span>

                  <div className="flex items-center gap-4 bg-[#0B1220] p-3.5 rounded-[16px] border border-gray-800 w-full max-w-sm mt-2 text-left">
                    <UserAvatar
                      photoUrl={scannedResult.student.photoUrl}
                      name={scannedResult.student.name}
                      className="w-14 h-14"
                      iconClassName="w-7 h-7"
                    />
                    <div className="min-w-0 flex-1">
                      <h4 className="text-base font-bold text-white truncate">{scannedResult.student.name}</h4>
                      <p className="text-xs text-emerald-400 font-mono font-semibold">
                        ID: {scannedResult.student.id} | Roll: {scannedResult.student.rollNumber}
                      </p>
                      <p className="text-[11px] text-gray-400 mt-0.5">
                        {scannedResult.student.class} ({scannedResult.student.section}) • Scan Time: {scannedResult.timeStr}
                      </p>
                    </div>
                  </div>

                  <p className="text-[11px] text-emerald-400/80 font-medium mt-3 flex items-center gap-1">
                    <RotateCcw className="w-3 h-3 animate-spin" />
                    <span>Returning to scanner mode...</span>
                  </p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Manual Barcode Search Form */}
          <form onSubmit={handleManualSubmit} className="w-full max-w-md mt-6 flex gap-2">
            <div className="relative flex-1">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="text"
                value={manualInput}
                onChange={(e) => setManualInput(e.target.value)}
                placeholder="Enter Student Barcode..."
                className="w-full bg-[#0B1220] border border-gray-800 rounded-[14px] pl-10 pr-4 py-2.5 text-xs text-white placeholder-gray-500 focus:outline-none focus:border-emerald-500 font-mono"
              />
            </div>
            <button
              type="submit"
              className="px-4 py-2.5 bg-emerald-500 hover:bg-emerald-400 text-[#0B1220] font-bold text-xs rounded-[14px] transition-all shrink-0"
            >
              Scan
            </button>
          </form>
        </div>

        {/* Right 1 Col: Quick Test Barcode Scanner Panel */}
        <div className="bg-[#111827] border border-gray-800 rounded-[24px] p-5 shadow-xl flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4 pb-3 border-b border-gray-800">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-emerald-400" />
                <h3 className="text-xs font-bold text-[#FFFFFF] uppercase tracking-wider">
                  Interactive Barcode Simulator
                </h3>
              </div>
              <span className="text-[10px] bg-emerald-500/20 text-emerald-400 px-2 py-0.5 rounded-full font-mono">
                {students.length} Registered
              </span>
            </div>

            <p className="text-[11px] text-gray-400 mb-3">
              Click any student ID card below to trigger an instant real-time barcode scan:
            </p>

            <div className="space-y-2 max-h-[340px] overflow-y-auto pr-1">
              {students.length === 0 ? (
                <div className="text-center py-8 px-4 text-gray-500 italic text-xs bg-[#0B1220] rounded-[14px] border border-gray-800">
                  No registered students in roster. Add students in the Students tab to scan barcodes.
                </div>
              ) : (
                students.map((student) => {
                  const todayStr = new Date().toISOString().split('T')[0];
                  const alreadyScanned = attendanceRecords.some(
                    r => r.studentId === student.id && r.date === todayStr && r.subject === config.subject
                  );

                  return (
                    <button
                      key={student.id}
                      onClick={() => processBarcodeScan(student.barcode)}
                      className={`w-full flex items-center justify-between p-2.5 rounded-[14px] border text-left transition-all group ${
                        alreadyScanned
                          ? 'bg-gray-900/60 border-gray-800 opacity-60'
                          : 'bg-[#0B1220] border-gray-800 hover:border-emerald-500/60 hover:bg-[#0B1220]/90'
                      }`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <UserAvatar
                          photoUrl={student.photoUrl}
                          name={student.name}
                          className="w-8 h-8"
                          iconClassName="w-4 h-4"
                        />
                        <div className="min-w-0">
                          <h5 className="text-xs font-semibold text-white truncate group-hover:text-emerald-400 transition-colors">
                            {student.name}
                          </h5>
                          <p className="text-[10px] text-gray-500 font-mono">
                            ID: {student.id} • {student.class}
                          </p>
                        </div>
                      </div>

                      <span
                        className={`text-[10px] font-mono font-semibold px-2 py-1 rounded-[8px] shrink-0 ${
                          alreadyScanned
                            ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                            : 'bg-gray-800 text-gray-300 group-hover:bg-emerald-500 group-hover:text-[#0B1220]'
                        }`}
                      >
                        {alreadyScanned ? 'SCANNED' : 'SCAN'}
                      </span>
                    </button>
                  );
                })
              )}
            </div>
          </div>

          {/* Test Unknown Barcode trigger */}
          <div className="mt-4 pt-3 border-t border-gray-800 space-y-2">
            <button
              onClick={() => processBarcodeScan('UNKNOWN-9999')}
              className="w-full py-2 px-3 bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/30 rounded-[12px] text-[11px] font-semibold flex items-center justify-center gap-1.5 transition-all"
            >
              <ShieldAlert className="w-3.5 h-3.5" />
              <span>Test Unknown Barcode Alert</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
