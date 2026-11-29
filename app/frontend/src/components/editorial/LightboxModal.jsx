import { Box, Modal, Text } from '@mantine/core';

export function LightboxModal({ item, onClose }) {
  return (
    <Modal
      opened={Boolean(item)}
      onClose={onClose}
      size="lg"
      centered
      padding="md"
      title={
        item ? (
          <Text fw={600} size="sm" style={{ letterSpacing: '-0.01em' }}>
            {item.title}
          </Text>
        ) : null
      }
    >
      {item && (
        <Box>
          <img
            src={item.image}
            alt={item.title}
            style={{
              width: '100%',
              maxHeight: '72vh',
              objectFit: 'contain',
              borderRadius: 14,
              background: '#0E0E10',
              display: 'block',
            }}
          />
          {item.caption && (
            <Text size="sm" c="dimmed" mt="sm" ta="center">
              {item.caption}
            </Text>
          )}
        </Box>
      )}
    </Modal>
  );
}
