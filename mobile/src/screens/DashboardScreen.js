import React, {useEffect, useState, useCallback} from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  RefreshControl,
  StatusBar,
  Alert,
} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {useAuth} from '../context/AuthContext';
import api from '../api/client';

const STATUS_COLORS = {
  open: '#1D9E75',
  in_progress: '#BA7517',
  on_hold: '#888780',
  completed: '#185FA5',
  cancelled: '#A32D2D',
};

const PRIORITY_COLORS = {
  low: '#639922',
  medium: '#BA7517',
  high: '#D85A30',
  critical: '#A32D2D',
};

export default function DashboardScreen({navigation}) {
  const {user, logout} = useAuth();
  const [workOrders, setWorkOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchWorkOrders = useCallback(async () => {
    try {
      const {data} = await api.get('/work-orders');
      setWorkOrders(data.workOrders);
    } catch (err) {
      Alert.alert('Error', 'Could not load work orders. Check your connection.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchWorkOrders();
  }, [fetchWorkOrders]);

  const onRefresh = () => {
    setRefreshing(true);
    fetchWorkOrders();
  };

  const handleLogout = () => {
    Alert.alert('Logout', 'Are you sure you want to logout?', [
      {text: 'Cancel', style: 'cancel'},
      {text: 'Logout', style: 'destructive', onPress: logout},
    ]);
  };

  const renderItem = ({item}) => (
    <TouchableOpacity
      style={styles.card}
      activeOpacity={0.7}
      onPress={() => navigation.navigate('WorkOrderDetail', {workOrder: item})}>
      <View style={styles.cardTop}>
        <Text style={styles.woId}>{item.id}</Text>
        <View
          style={[
            styles.statusBadge,
            {backgroundColor: STATUS_COLORS[item.status] + '22'},
          ]}>
          <Text
            style={[styles.statusText, {color: STATUS_COLORS[item.status]}]}>
            {item.status.replace('_', ' ')}
          </Text>
        </View>
      </View>

      <Text style={styles.woTitle} numberOfLines={2}>
        {item.title}
      </Text>

      {item.location ? (
        <Text style={styles.woLocation} numberOfLines={1}>
          {item.location}
        </Text>
      ) : null}

      <View style={styles.cardBottom}>
        <View
          style={[
            styles.priorityDot,
            {backgroundColor: PRIORITY_COLORS[item.priority]},
          ]}
        />
        <Text style={styles.priorityLabel}>{item.priority}</Text>
        <Text style={styles.dateLabel}>
          {new Date(item.createdAt).toLocaleDateString('en-MY')}
        </Text>
      </View>
    </TouchableOpacity>
  );

  const summary = {
    open: workOrders.filter(w => w.status === 'open').length,
    in_progress: workOrders.filter(w => w.status === 'in_progress').length,
    completed: workOrders.filter(w => w.status === 'completed').length,
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <StatusBar barStyle="light-content" backgroundColor="#0F6E56" />

      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.greeting}>
            Hello, {user?.name?.split(' ')[0]}
          </Text>
          <Text style={styles.roleLabel}>{user?.role}</Text>
        </View>
        <TouchableOpacity
          style={styles.logoutBtn}
          onPress={handleLogout}
          activeOpacity={0.7}>
          <Text style={styles.logoutText}>Logout</Text>
        </TouchableOpacity>
      </View>

      {/* Summary strip */}
      <View style={styles.summaryStrip}>
        <View style={styles.summaryItem}>
          <Text style={[styles.summaryCount, {color: '#1D9E75'}]}>
            {summary.open}
          </Text>
          <Text style={styles.summaryLabel}>Open</Text>
        </View>
        <View style={styles.summarySep} />
        <View style={styles.summaryItem}>
          <Text style={[styles.summaryCount, {color: '#BA7517'}]}>
            {summary.in_progress}
          </Text>
          <Text style={styles.summaryLabel}>In Progress</Text>
        </View>
        <View style={styles.summarySep} />
        <View style={styles.summaryItem}>
          <Text style={[styles.summaryCount, {color: '#185FA5'}]}>
            {summary.completed}
          </Text>
          <Text style={styles.summaryLabel}>Completed</Text>
        </View>
      </View>

      <Text style={styles.sectionTitle}>Work Orders</Text>

      {loading ? (
        <ActivityIndicator
          style={styles.loader}
          size="large"
          color="#0F6E56"
        />
      ) : (
        <FlatList
          data={workOrders}
          keyExtractor={item => item.id}
          renderItem={renderItem}
          contentContainerStyle={
            workOrders.length === 0 ? styles.emptyContainer : styles.listContent
          }
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              colors={['#0F6E56']}
            />
          }
          ListEmptyComponent={
            <Text style={styles.emptyText}>No work orders found.</Text>
          }
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {flex: 1, backgroundColor: '#f2f2f2'},
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#0F6E56',
    paddingHorizontal: 20,
    paddingBottom: 20,
    paddingTop: 8,
  },
  greeting: {fontSize: 20, fontWeight: '700', color: '#fff'},
  roleLabel: {
    fontSize: 13,
    color: '#9FE1CB',
    marginTop: 2,
    textTransform: 'capitalize',
  },
  logoutBtn: {
    backgroundColor: 'rgba(255,255,255,0.15)',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 8,
  },
  logoutText: {color: '#fff', fontSize: 13, fontWeight: '600'},
  summaryStrip: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    marginHorizontal: 16,
    marginTop: -12,
    borderRadius: 12,
    paddingVertical: 14,
    elevation: 3,
    shadowColor: '#000',
    shadowOpacity: 0.08,
    shadowRadius: 6,
    shadowOffset: {width: 0, height: 2},
  },
  summaryItem: {flex: 1, alignItems: 'center'},
  summaryCount: {fontSize: 24, fontWeight: '700'},
  summaryLabel: {fontSize: 12, color: '#888', marginTop: 2},
  summarySep: {width: 1, backgroundColor: '#eee'},
  sectionTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: '#333',
    marginHorizontal: 16,
    marginTop: 20,
    marginBottom: 10,
  },
  loader: {marginTop: 60},
  listContent: {paddingHorizontal: 16, paddingBottom: 24},
  emptyContainer: {flex: 1, justifyContent: 'center', alignItems: 'center'},
  emptyText: {color: '#aaa', fontSize: 15, marginTop: 60},
  card: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    elevation: 2,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 4,
    shadowOffset: {width: 0, height: 1},
  },
  cardTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  woId: {fontSize: 12, color: '#aaa', fontWeight: '600'},
  statusBadge: {paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6},
  statusText: {fontSize: 11, fontWeight: '700', textTransform: 'capitalize'},
  woTitle: {fontSize: 15, fontWeight: '600', color: '#1a1a1a', lineHeight: 21},
  woLocation: {fontSize: 13, color: '#888', marginTop: 4},
  cardBottom: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 12,
  },
  priorityDot: {width: 8, height: 8, borderRadius: 4, marginRight: 6},
  priorityLabel: {
    fontSize: 12,
    color: '#888',
    flex: 1,
    textTransform: 'capitalize',
  },
  dateLabel: {fontSize: 12, color: '#bbb'},
});
