package repository

import (
	"lottery-backend/internal/model"

	"gorm.io/gorm"
)

// EventRepository 事件数据访问
type EventRepository struct {
	db *gorm.DB
}

// NewEventRepository 创建事件仓库
func NewEventRepository(db *gorm.DB) *EventRepository {
	return &EventRepository{db: db}
}

// Create 创建事件
func (r *EventRepository) Create(event *model.UserEvent) error {
	return r.db.Create(event).Error
}

// BatchCreate 批量创建事件
func (r *EventRepository) BatchCreate(events []model.UserEvent) error {
	if len(events) == 0 {
		return nil
	}
	return r.db.CreateInBatches(events, 100).Error
}

// GetByTxHash 根据交易哈希获取事件
func (r *EventRepository) GetByTxHash(txHash string) ([]model.UserEvent, error) {
	var events []model.UserEvent
	err := r.db.Where("tx_hash = ?", txHash).Find(&events).Error
	return events, err
}

// ExistsByTxHashAndType 检查事件是否存在
func (r *EventRepository) ExistsByTxHashAndType(txHash, eventType string) (bool, error) {
	var count int64
	err := r.db.Model(&model.UserEvent{}).
		Where("tx_hash = ? AND event_type = ?", txHash, eventType).
		Count(&count).Error
	return count > 0, err
}
