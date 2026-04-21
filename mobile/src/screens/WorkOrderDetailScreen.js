import React, {useState} from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ActivityIndicator,
  TextInput,
} from 'react-native';
import api from '../api/client';

const STATUS_OPTIONS = [
  'open',
  'in_progress',
  'on_hold',
  'completed',
  'cancelled',
];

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

const InfoRow = ({label, value}) => (
  <View style={styles.infoRow}>
    <Text style={styles.infoLabel}>{label}</Text>
    <Text style={styles.infoValue}>{value || '—'}</Text>
  </View>
);

export default function WorkOrderDetailScreen({route}) {
  const {workOrder: initial} = route.params;
  const [workOrder, setWorkOrder] = useState(initial);
  const [selectedStatus, setSelectedStatus] = useState(initial.status);
  const [comment, setComment] = useState('');
  const [loading, setLoading] = useState(false);

  const handleUpdate = async () => {
    if (selectedStatus === workOrder.status && !comment.trim()) {
      Alert.alert('No changes', 'Select a new status or add a comment.');
      return;
    }
    setLoading(true);
    try {
      const {data} = await api.patch(`/work-orders/${workOrder.id}/status`, {
        status: selectedStatus,
        comment: comment.trim() || undefined,
      });
      setWorkOrder(data.workOrder);
      setComment('');
      Alert.alert('Success', 'Work order updated.');
    } catch (err) {
      Alert.alert(
        'Error',
        err.response?.data?.error || 'Failed to update. Try again.',
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}>

      {/* Status badge + ID */}
      <View style={styles.topRow}>
        <Text style={styles.woId}>{workOrder.id}</Text>
        <View
          style={[
            styles.statusBadge,
            {backgroundColor: STATUS_COLORS[workOrder.status] + '22'},
          ]}>
          <Text
            style={[styles.statusText, {color: STATUS_COLORS[workOrder.status]}]}>
            {workOrder.status.replace('_', ' ')}
          </Text>
        </View>
      </View>

      <Text style={styles.title}>{workOrder.title}</Text>

      {/* Priority indicator */}
      <View style={styles.priorityRow}>
        <View
          style={[
            styles.priorityDot,
            {backgroundColor: PRIORITY_COLORS[workOrder.priority]},
          ]}
        />
        <Text
          style={[
            styles.priorityText,
            {color: PRIORITY_COLORS[workOrder.priority]},
          ]}>
          {workOrder.priority} priority
        </Text>
      </View>

      {/* Details card */}
      <View style={styles.card}>
        <InfoRow label="Description" value={workOrder.description} />
        <InfoRow label="Location" value={workOrder.location} />
        <InfoRow label="Equipment" value={workOrder.equipmentId} />
        <InfoRow
          label="Due date"
          value={
            workOrder.dueDate
              ? new Date(workOrder.dueDate).toLocaleDateString('en-MY')
              : null
          }
        />
        <InfoRow
          label="Created"
          value={new Date(workOrder.createdAt).toLocaleString('en-MY')}
        />
        <InfoRow
          label="Updated"
          value={new Date(workOrder.updatedAt).toLocaleString('en-MY')}
        />
      </View>

      {/* Status update */}
      <Text style={styles.sectionTitle}>Update Status</Text>
      <View style={styles.card}>
        <View style={styles.chipGrid}>
          {STATUS_OPTIONS.map(s => (
            <TouchableOpacity
              key={s}
              activeOpacity={0.7}
              style={[
                styles.chip,
                selectedStatus === s && {
                  backgroundColor: STATUS_COLORS[s],
                  borderColor: STATUS_COLORS[s],
                },
              ]}
              onPress={() => setSelectedStatus(s)}>
              <Text
                style={[
                  styles.chipText,
                  selectedStatus === s && {color: '#fff'},
                ]}>
                {s.replace('_', ' ')}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <Text style={styles.commentLabel}>Comment (optional)</Text>
        <TextInput
          style={styles.commentInput}
          value={comment}
          onChangeText={setComment}
          placeholder="Describe what was done..."
          placeholderTextColor="#bbb"
          multiline
          numberOfLines={3}
          textAlignVertical="top"
        />

        <TouchableOpacity
          style={[styles.saveBtn, loading && {opacity: 0.6}]}
          onPress={handleUpdate}
          disabled={loading}
          activeOpacity={0.8}>
          {loading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.saveBtnText}>Save Update</Text>
          )}
        </TouchableOpacity>
      </View>

      {/* Activity / comments */}
      {workOrder.comments?.length > 0 && (
        <>
          <Text style={styles.sectionTitle}>Activity</Text>
          <View style={styles.card}>
            {workOrder.comments.map((c, i) => (
              <View
                key={c.id}
                style={[
                  styles.commentItem,
                  i < workOrder.comments.length - 1 && styles.commentBorder,
                ]}>
                <Text style={styles.commentText}>{c.text}</Text>
                <Text style={styles.commentDate}>
                  {new Date(c.createdAt).toLocaleString('en-MY')}
                </Text>
              </View>
            ))}
          </View>
        </>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {flex: 1, backgroundColor: '#f2f2f2'},
  content: {padding: 16, paddingBottom: 40},
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  woId: {fontSize: 13, color: '#aaa', fontWeight: '600'},
  statusBadge: {paddingHorizontal: 10, paddingVertical: 4, borderRadius: 6},
  statusText: {fontSize: 12, fontWeight: '700', textTransform: 'capitalize'},
  title: {
    fontSize: 20,
    fontWeight: '700',
    color: '#111',
    lineHeight: 28,
    marginBottom: 8,
  },
  priorityRow: {flexDirection: 'row', alignItems: 'center', marginBottom: 16},
  priorityDot: {width: 9, height: 9, borderRadius: 5, marginRight: 7},
  priorityText: {fontSize: 13, fontWeight: '600', textTransform: 'capitalize'},
  card: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    elevation: 2,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 4,
    shadowOffset: {width: 0, height: 1},
  },
  infoRow: {
    flexDirection: 'row',
    paddingVertical: 9,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  infoLabel: {width: 90, fontSize: 13, color: '#999'},
  infoValue: {flex: 1, fontSize: 13, color: '#222'},
  sectionTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#444',
    marginBottom: 8,
    marginTop: 4,
  },
  chipGrid: {flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 16},
  chip: {
    borderWidth: 1.5,
    borderColor: '#ddd',
    borderRadius: 20,
    paddingHorizontal: 14,
    paddingVertical: 7,
  },
  chipText: {fontSize: 13, color: '#666', textTransform: 'capitalize'},
  commentLabel: {fontSize: 13, color: '#777', marginBottom: 8},
  commentInput: {
    borderWidth: 1,
    borderColor: '#e0e0e0',
    borderRadius: 10,
    padding: 12,
    fontSize: 14,
    color: '#222',
    backgroundColor: '#fafafa',
    minHeight: 80,
  },
  saveBtn: {
    backgroundColor: '#0F6E56',
    borderRadius: 10,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: 16,
  },
  saveBtnText: {color: '#fff', fontWeight: '700', fontSize: 15},
  commentItem: {paddingVertical: 10},
  commentBorder: {borderBottomWidth: 1, borderBottomColor: '#f0f0f0'},
  commentText: {fontSize: 14, color: '#333'},
  commentDate: {fontSize: 11, color: '#bbb', marginTop: 4},
});
