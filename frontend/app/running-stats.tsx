import React, { useState, useMemo } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  SafeAreaView,
  Modal,
  Dimensions
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useAppStore } from '../src/store/appStore';
import { runningRecords, fitnessExercises, calorieRates, motivationalQuotes } from '../src/data/sportsData';

const { width } = Dimensions.get('window');

type AgeGroup = '18-29' | '30-39' | '40-49' | '50-59' | '60+';
type Gender = 'men' | 'women';

export default function RunningStatsScreen() {
  const router = useRouter();
  const { theme, language } = useAppStore();
  const [selectedEvent, setSelectedEvent] = useState(runningRecords[0]);
  const [selectedGender, setSelectedGender] = useState<Gender>('men');
  const [selectedAge, setSelectedAge] = useState<AgeGroup>('30-39');
  const [showEventModal, setShowEventModal] = useState(false);
  const [activeTab, setActiveTab] = useState<'records' | 'fitness' | 'calories'>('records');

  const t = useMemo(() => ({
    title: language === 'it' ? 'Statistiche Sport' : 'Sports Stats',
    worldRecord: language === 'it' ? 'Record Mondiale' : 'World Record',
    averageAmateur: language === 'it' ? 'Media Amatori' : 'Amateur Average',
    yourAge: language === 'it' ? 'La Tua Età' : 'Your Age',
    tips: language === 'it' ? 'Consigli' : 'Tips',
    beatThePro: language === 'it' ? 'Sfida il Pro' : 'Beat the Pro',
    startChallenge: language === 'it' ? 'Inizia Sfida' : 'Start Challenge',
    men: language === 'it' ? 'Uomini' : 'Men',
    women: language === 'it' ? 'Donne' : 'Women',
    records: language === 'it' ? 'Record' : 'Records',
    fitness: language === 'it' ? 'Fitness' : 'Fitness',
    calories: language === 'it' ? 'Calorie' : 'Calories',
    beginner: language === 'it' ? 'Principiante' : 'Beginner',
    intermediate: language === 'it' ? 'Intermedio' : 'Intermediate',
    advanced: language === 'it' ? 'Avanzato' : 'Advanced',
    sets: language === 'it' ? 'serie' : 'sets',
    rest: language === 'it' ? 'riposo' : 'rest',
    calPerMin: language === 'it' ? 'cal/min' : 'cal/min',
    selectActivity: language === 'it' ? 'Seleziona Attività' : 'Select Activity',
    light: language === 'it' ? 'Leggero' : 'Light',
    moderate: language === 'it' ? 'Moderato' : 'Moderate',
    intense: language === 'it' ? 'Intenso' : 'Intense',
  }), [language]);

  const handleBeatThePro = () => {
    // Navigate to runner timer with pro's time as target
    const proTime = selectedGender === 'men' 
      ? selectedEvent.worldRecordMen.timeMs 
      : selectedEvent.worldRecordWomen.timeMs;
    
    // Store challenge info and navigate
    router.push({
      pathname: '/runner-timer',
      params: { 
        challengeTime: proTime,
        challengeName: selectedGender === 'men' 
          ? selectedEvent.worldRecordMen.athlete 
          : selectedEvent.worldRecordWomen.athlete,
        event: selectedEvent.event
      }
    });
  };

  const renderRecordsTab = () => (
    <ScrollView showsVerticalScrollIndicator={false}>
      {/* Event Selector */}
      <TouchableOpacity
        style={[styles.eventSelector, { backgroundColor: theme.primary + '15', borderColor: theme.primary + '30' }]}
        onPress={() => setShowEventModal(true)}
      >
        <View style={styles.eventInfo}>
          <Ionicons name={selectedEvent.icon as any} size={24} color={theme.primary} />
          <View style={{ marginLeft: 12 }}>
            <Text style={[styles.eventName, { color: theme.primary }]}>{selectedEvent.event}</Text>
            <Text style={[styles.eventDistance, { color: theme.primary + '70' }]}>{selectedEvent.distance}</Text>
          </View>
        </View>
        <Ionicons name="chevron-down" size={20} color={theme.primary} />
      </TouchableOpacity>

      {/* Gender Toggle */}
      <View style={styles.toggleContainer}>
        <TouchableOpacity
          style={[
            styles.toggleBtn,
            { borderColor: theme.primary + '40' },
            selectedGender === 'men' && { backgroundColor: theme.primary }
          ]}
          onPress={() => setSelectedGender('men')}
        >
          <Ionicons 
            name="man" 
            size={18} 
            color={selectedGender === 'men' ? theme.background : theme.primary} 
          />
          <Text style={[
            styles.toggleText,
            { color: selectedGender === 'men' ? theme.background : theme.primary }
          ]}>{t.men}</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[
            styles.toggleBtn,
            { borderColor: theme.primary + '40' },
            selectedGender === 'women' && { backgroundColor: theme.primary }
          ]}
          onPress={() => setSelectedGender('women')}
        >
          <Ionicons 
            name="woman" 
            size={18} 
            color={selectedGender === 'women' ? theme.background : theme.primary} 
          />
          <Text style={[
            styles.toggleText,
            { color: selectedGender === 'women' ? theme.background : theme.primary }
          ]}>{t.women}</Text>
        </TouchableOpacity>
      </View>

      {/* World Record Card */}
      <View style={[styles.recordCard, { backgroundColor: '#FFD70020', borderColor: '#FFD700' }]}>
        <View style={styles.recordHeader}>
          <Text style={styles.medalEmoji}>🏆</Text>
          <Text style={[styles.recordTitle, { color: '#B8860B' }]}>{t.worldRecord}</Text>
        </View>
        <Text style={[styles.recordTime, { color: '#B8860B' }]}>
          {selectedGender === 'men' 
            ? selectedEvent.worldRecordMen.time 
            : selectedEvent.worldRecordWomen.time}
        </Text>
        <Text style={[styles.recordAthlete, { color: '#B8860B' }]}>
          {selectedGender === 'men' 
            ? `${selectedEvent.worldRecordMen.athlete} (${selectedEvent.worldRecordMen.country}, ${selectedEvent.worldRecordMen.year})`
            : `${selectedEvent.worldRecordWomen.athlete} (${selectedEvent.worldRecordWomen.country}, ${selectedEvent.worldRecordWomen.year})`}
        </Text>
        
        {/* Beat the Pro Button */}
        <TouchableOpacity
          style={[styles.beatProBtn, { backgroundColor: '#FFD700' }]}
          onPress={handleBeatThePro}
        >
          <Ionicons name="flash" size={18} color="#000" />
          <Text style={styles.beatProText}>{t.beatThePro}</Text>
        </TouchableOpacity>
      </View>

      {/* Amateur Average Card */}
      <View style={[styles.recordCard, { backgroundColor: theme.primary + '10', borderColor: theme.primary + '30' }]}>
        <View style={styles.recordHeader}>
          <Text style={styles.medalEmoji}>👥</Text>
          <Text style={[styles.recordTitle, { color: theme.primary }]}>{t.averageAmateur}</Text>
        </View>
        <Text style={[styles.recordTime, { color: theme.primary }]}>
          {selectedGender === 'men' 
            ? selectedEvent.averageAmateur.men.time 
            : selectedEvent.averageAmateur.women.time}
        </Text>
      </View>

      {/* Age Group Selector */}
      <Text style={[styles.sectionTitle, { color: theme.primary }]}>{t.yourAge}</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.ageScroll}>
        {(['18-29', '30-39', '40-49', '50-59', '60+'] as AgeGroup[]).map((age) => (
          <TouchableOpacity
            key={age}
            style={[
              styles.ageBtn,
              { borderColor: theme.primary + '40' },
              selectedAge === age && { backgroundColor: theme.primary }
            ]}
            onPress={() => setSelectedAge(age)}
          >
            <Text style={[
              styles.ageText,
              { color: selectedAge === age ? theme.background : theme.primary }
            ]}>{age}</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* Age-based Average */}
      <View style={[styles.ageCard, { backgroundColor: theme.primary + '08', borderColor: theme.primary + '20' }]}>
        <Text style={[styles.ageCardTitle, { color: theme.primary }]}>
          {language === 'it' ? 'Tempo medio per' : 'Average time for'} {selectedAge} {language === 'it' ? 'anni' : 'years'}
        </Text>
        <Text style={[styles.ageCardTime, { color: theme.primary }]}>
          {selectedGender === 'men' 
            ? selectedEvent.averageByAge[selectedAge].men 
            : selectedEvent.averageByAge[selectedAge].women}
        </Text>
      </View>

      {/* Tips */}
      <Text style={[styles.sectionTitle, { color: theme.primary }]}>{t.tips}</Text>
      <View style={[styles.tipsCard, { backgroundColor: theme.primary + '08' }]}>
        {selectedEvent.tips.map((tip, index) => (
          <View key={index} style={styles.tipRow}>
            <Text style={[styles.tipBullet, { color: theme.primary }]}>💡</Text>
            <Text style={[styles.tipText, { color: theme.primary }]}>{tip}</Text>
          </View>
        ))}
      </View>

      <View style={{ height: 100 }} />
    </ScrollView>
  );

  const renderFitnessTab = () => (
    <ScrollView showsVerticalScrollIndicator={false}>
      {fitnessExercises.map((exercise) => (
        <View 
          key={exercise.id} 
          style={[styles.fitnessCard, { backgroundColor: theme.primary + '08', borderColor: theme.primary + '20' }]}
        >
          <View style={styles.fitnessHeader}>
            <View style={[styles.fitnessIcon, { backgroundColor: theme.primary + '20' }]}>
              <Ionicons name={exercise.icon as any} size={24} color={theme.primary} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={[styles.fitnessName, { color: theme.primary }]}>
                {language === 'it' ? exercise.nameIt : exercise.name}
              </Text>
              <Text style={[styles.fitnessCategory, { color: theme.primary + '60' }]}>
                {exercise.category} • {exercise.caloriesPerMinute} {t.calPerMin}
              </Text>
            </View>
          </View>

          <View style={styles.levelsContainer}>
            {/* Beginner */}
            <View style={[styles.levelCard, { backgroundColor: '#10B98120' }]}>
              <Text style={[styles.levelTitle, { color: '#10B981' }]}>{t.beginner}</Text>
              <Text style={[styles.levelDuration, { color: '#10B981' }]}>
                {exercise.recommendedTime.beginner.duration}
              </Text>
              <Text style={[styles.levelSets, { color: '#10B98180' }]}>
                {exercise.recommendedTime.beginner.sets} {t.sets} • {exercise.recommendedTime.beginner.rest} {t.rest}
              </Text>
            </View>

            {/* Intermediate */}
            <View style={[styles.levelCard, { backgroundColor: '#F59E0B20' }]}>
              <Text style={[styles.levelTitle, { color: '#F59E0B' }]}>{t.intermediate}</Text>
              <Text style={[styles.levelDuration, { color: '#F59E0B' }]}>
                {exercise.recommendedTime.intermediate.duration}
              </Text>
              <Text style={[styles.levelSets, { color: '#F59E0B80' }]}>
                {exercise.recommendedTime.intermediate.sets} {t.sets} • {exercise.recommendedTime.intermediate.rest} {t.rest}
              </Text>
            </View>

            {/* Advanced */}
            <View style={[styles.levelCard, { backgroundColor: '#EF444420' }]}>
              <Text style={[styles.levelTitle, { color: '#EF4444' }]}>{t.advanced}</Text>
              <Text style={[styles.levelDuration, { color: '#EF4444' }]}>
                {exercise.recommendedTime.advanced.duration}
              </Text>
              <Text style={[styles.levelSets, { color: '#EF444480' }]}>
                {exercise.recommendedTime.advanced.sets} {t.sets} • {exercise.recommendedTime.advanced.rest} {t.rest}
              </Text>
            </View>
          </View>

          {/* Tips */}
          <View style={styles.fitnessTips}>
            {(language === 'it' ? exercise.tipsIt : exercise.tips).map((tip, i) => (
              <Text key={i} style={[styles.fitnessTip, { color: theme.primary + '80' }]}>
                • {tip}
              </Text>
            ))}
          </View>
        </View>
      ))}
      <View style={{ height: 100 }} />
    </ScrollView>
  );

  const renderCaloriesTab = () => (
    <ScrollView showsVerticalScrollIndicator={false}>
      <Text style={[styles.calorieIntro, { color: theme.primary + '80' }]}>
        {language === 'it' 
          ? 'Calorie bruciate al minuto per intensità di allenamento'
          : 'Calories burned per minute by workout intensity'}
      </Text>

      {Object.entries(calorieRates).map(([activity, rates]) => (
        <View 
          key={activity}
          style={[styles.calorieCard, { backgroundColor: theme.primary + '08', borderColor: theme.primary + '20' }]}
        >
          <Text style={[styles.calorieActivity, { color: theme.primary }]}>
            {activity.replace('_', ' ').charAt(0).toUpperCase() + activity.replace('_', ' ').slice(1)}
          </Text>
          
          <View style={styles.calorieRates}>
            <View style={[styles.rateBox, { backgroundColor: '#10B98115' }]}>
              <Text style={[styles.rateLabel, { color: '#10B981' }]}>{t.light}</Text>
              <Text style={[styles.rateValue, { color: '#10B981' }]}>{rates.light}</Text>
              <Text style={[styles.rateUnit, { color: '#10B98180' }]}>{t.calPerMin}</Text>
            </View>
            <View style={[styles.rateBox, { backgroundColor: '#F59E0B15' }]}>
              <Text style={[styles.rateLabel, { color: '#F59E0B' }]}>{t.moderate}</Text>
              <Text style={[styles.rateValue, { color: '#F59E0B' }]}>{rates.moderate}</Text>
              <Text style={[styles.rateUnit, { color: '#F59E0B80' }]}>{t.calPerMin}</Text>
            </View>
            <View style={[styles.rateBox, { backgroundColor: '#EF444415' }]}>
              <Text style={[styles.rateLabel, { color: '#EF4444' }]}>{t.intense}</Text>
              <Text style={[styles.rateValue, { color: '#EF4444' }]}>{rates.intense}</Text>
              <Text style={[styles.rateUnit, { color: '#EF444480' }]}>{t.calPerMin}</Text>
            </View>
          </View>
        </View>
      ))}
      <View style={{ height: 100 }} />
    </ScrollView>
  );

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={24} color={theme.primary} />
        </TouchableOpacity>
        <Text style={[styles.title, { color: theme.primary }]}>{t.title}</Text>
        <View style={{ width: 40 }} />
      </View>

      {/* Tab Bar */}
      <View style={[styles.tabBar, { borderColor: theme.primary + '20' }]}>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'records' && { borderBottomColor: theme.primary, borderBottomWidth: 2 }]}
          onPress={() => setActiveTab('records')}
        >
          <Ionicons 
            name="trophy" 
            size={18} 
            color={activeTab === 'records' ? theme.primary : theme.primary + '50'} 
          />
          <Text style={[
            styles.tabText, 
            { color: activeTab === 'records' ? theme.primary : theme.primary + '50' }
          ]}>{t.records}</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'fitness' && { borderBottomColor: theme.primary, borderBottomWidth: 2 }]}
          onPress={() => setActiveTab('fitness')}
        >
          <Ionicons 
            name="fitness" 
            size={18} 
            color={activeTab === 'fitness' ? theme.primary : theme.primary + '50'} 
          />
          <Text style={[
            styles.tabText, 
            { color: activeTab === 'fitness' ? theme.primary : theme.primary + '50' }
          ]}>{t.fitness}</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'calories' && { borderBottomColor: theme.primary, borderBottomWidth: 2 }]}
          onPress={() => setActiveTab('calories')}
        >
          <Ionicons 
            name="flame" 
            size={18} 
            color={activeTab === 'calories' ? theme.primary : theme.primary + '50'} 
          />
          <Text style={[
            styles.tabText, 
            { color: activeTab === 'calories' ? theme.primary : theme.primary + '50' }
          ]}>{t.calories}</Text>
        </TouchableOpacity>
      </View>

      {/* Content */}
      <View style={styles.content}>
        {activeTab === 'records' && renderRecordsTab()}
        {activeTab === 'fitness' && renderFitnessTab()}
        {activeTab === 'calories' && renderCaloriesTab()}
      </View>

      {/* Event Selection Modal */}
      <Modal visible={showEventModal} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { backgroundColor: theme.background }]}>
            <View style={styles.modalHeader}>
              <Text style={[styles.modalTitle, { color: theme.primary }]}>{t.selectActivity}</Text>
              <TouchableOpacity onPress={() => setShowEventModal(false)}>
                <Ionicons name="close" size={24} color={theme.primary} />
              </TouchableOpacity>
            </View>
            <ScrollView>
              {runningRecords.map((event) => (
                <TouchableOpacity
                  key={event.id}
                  style={[
                    styles.eventOption,
                    { borderColor: theme.primary + '20' },
                    selectedEvent.id === event.id && { backgroundColor: theme.primary + '15' }
                  ]}
                  onPress={() => {
                    setSelectedEvent(event);
                    setShowEventModal(false);
                  }}
                >
                  <Ionicons name={event.icon as any} size={24} color={theme.primary} />
                  <View style={{ marginLeft: 12, flex: 1 }}>
                    <Text style={[styles.eventOptionName, { color: theme.primary }]}>{event.event}</Text>
                    <Text style={[styles.eventOptionDistance, { color: theme.primary + '60' }]}>{event.distance}</Text>
                  </View>
                  {selectedEvent.id === event.id && (
                    <Ionicons name="checkmark-circle" size={24} color={theme.primary} />
                  )}
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  backBtn: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  title: {
    fontSize: 18,
    fontWeight: '700',
  },
  tabBar: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    marginHorizontal: 16,
  },
  tab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    gap: 6,
  },
  tabText: {
    fontSize: 13,
    fontWeight: '600',
  },
  content: {
    flex: 1,
    paddingHorizontal: 16,
    paddingTop: 16,
  },
  eventSelector: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: 16,
  },
  eventInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  eventName: {
    fontSize: 16,
    fontWeight: '600',
  },
  eventDistance: {
    fontSize: 13,
    marginTop: 2,
  },
  toggleContainer: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 16,
  },
  toggleBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 1,
    gap: 8,
  },
  toggleText: {
    fontSize: 14,
    fontWeight: '600',
  },
  recordCard: {
    padding: 20,
    borderRadius: 16,
    borderWidth: 1,
    marginBottom: 16,
    alignItems: 'center',
  },
  recordHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 12,
  },
  medalEmoji: {
    fontSize: 24,
  },
  recordTitle: {
    fontSize: 14,
    fontWeight: '600',
  },
  recordTime: {
    fontSize: 36,
    fontWeight: '700',
    marginBottom: 8,
  },
  recordAthlete: {
    fontSize: 13,
    textAlign: 'center',
  },
  beatProBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 25,
    marginTop: 16,
    gap: 8,
  },
  beatProText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#000',
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 12,
    marginTop: 8,
  },
  ageScroll: {
    marginBottom: 16,
  },
  ageBtn: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 20,
    borderWidth: 1,
    marginRight: 10,
  },
  ageText: {
    fontSize: 14,
    fontWeight: '600',
  },
  ageCard: {
    padding: 20,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
    marginBottom: 16,
  },
  ageCardTitle: {
    fontSize: 14,
    marginBottom: 8,
  },
  ageCardTime: {
    fontSize: 28,
    fontWeight: '700',
  },
  tipsCard: {
    padding: 16,
    borderRadius: 12,
  },
  tipRow: {
    flexDirection: 'row',
    marginBottom: 10,
  },
  tipBullet: {
    marginRight: 10,
    fontSize: 16,
  },
  tipText: {
    flex: 1,
    fontSize: 14,
    lineHeight: 20,
  },
  fitnessCard: {
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: 12,
  },
  fitnessHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  fitnessIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  fitnessName: {
    fontSize: 16,
    fontWeight: '600',
  },
  fitnessCategory: {
    fontSize: 12,
    marginTop: 2,
  },
  levelsContainer: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 12,
  },
  levelCard: {
    flex: 1,
    padding: 10,
    borderRadius: 10,
    alignItems: 'center',
  },
  levelTitle: {
    fontSize: 10,
    fontWeight: '600',
    marginBottom: 4,
  },
  levelDuration: {
    fontSize: 12,
    fontWeight: '700',
  },
  levelSets: {
    fontSize: 9,
    marginTop: 4,
    textAlign: 'center',
  },
  fitnessTips: {
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: 'rgba(0,0,0,0.05)',
  },
  fitnessTip: {
    fontSize: 12,
    marginBottom: 4,
  },
  calorieIntro: {
    fontSize: 14,
    marginBottom: 16,
    textAlign: 'center',
  },
  calorieCard: {
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: 12,
  },
  calorieActivity: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 12,
    textTransform: 'capitalize',
  },
  calorieRates: {
    flexDirection: 'row',
    gap: 8,
  },
  rateBox: {
    flex: 1,
    padding: 12,
    borderRadius: 10,
    alignItems: 'center',
  },
  rateLabel: {
    fontSize: 11,
    fontWeight: '600',
    marginBottom: 4,
  },
  rateValue: {
    fontSize: 20,
    fontWeight: '700',
  },
  rateUnit: {
    fontSize: 10,
    marginTop: 2,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    maxHeight: '80%',
    paddingBottom: 40,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0,0,0,0.1)',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '600',
  },
  eventOption: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
  },
  eventOptionName: {
    fontSize: 15,
    fontWeight: '500',
  },
  eventOptionDistance: {
    fontSize: 13,
    marginTop: 2,
  },
});
