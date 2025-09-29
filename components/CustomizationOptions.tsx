import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';

interface CustomizationOption {
  id: string;
  name: string;
  price?: number;
  category: string;
  levels?: string[];
}

interface CustomizationOptionsProps {
  title: string;
  options: CustomizationOption[];
  selectedOptions: string[];
  onToggleOption: (optionId: string) => void;
  multiSelect?: boolean;
  sauceLevels?: { [key: string]: string };
  onSauceLevelChange?: (sauceId: string, level: string) => void;
}

export default function CustomizationOptions({ 
  title, 
  options, 
  selectedOptions, 
  onToggleOption, 
  multiSelect = true,
  sauceLevels = {},
  onSauceLevelChange
}: CustomizationOptionsProps) {
  return (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>{title}</Text>
      {options.map(option => {
        const isSelected = selectedOptions.includes(option.id);
        const hasSauceLevels = option.levels && option.levels.length > 0;
        
        return (
          <View key={option.id}>
            <TouchableOpacity 
              style={[styles.option, isSelected && styles.selectedOption]}
              onPress={() => onToggleOption(option.id)}
            >
              <Text style={[styles.optionText, isSelected && styles.selectedText]}>
                {option.name}
                {option.price && option.price > 0 && ` (+$${option.price.toFixed(2)})`}
              </Text>
            </TouchableOpacity>
            
            {isSelected && hasSauceLevels && onSauceLevelChange && (
              <View style={styles.levelContainer}>
                {option.levels!.map(level => {
                  const isLevelSelected = sauceLevels[option.id] === level;
                  return (
                    <TouchableOpacity
                      key={level}
                      style={[styles.levelBtn, isLevelSelected && styles.selectedLevelBtn]}
                      onPress={() => onSauceLevelChange(option.id, level)}
                    >
                      <Text style={[styles.levelText, isLevelSelected && styles.selectedLevelText]}>
                        {level}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            )}
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  section: {
    padding: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 10,
    color: '#333',
  },
  option: {
    padding: 12,
    backgroundColor: '#f5f5f5',
    marginVertical: 2,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#ddd',
  },
  selectedOption: {
    backgroundColor: '#8B4513',
    borderColor: '#8B4513',
  },
  optionText: {
    fontSize: 14,
    color: '#333',
  },
  selectedText: {
    color: 'white',
    fontWeight: 'bold',
  },
  levelContainer: {
    flexDirection: 'row',
    marginTop: 8,
    marginLeft: 12,
    gap: 8,
  },
  levelBtn: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    backgroundColor: '#fff',
    borderRadius: 15,
    borderWidth: 1,
    borderColor: '#ddd',
  },
  selectedLevelBtn: {
    backgroundColor: '#d32f2f',
    borderColor: '#d32f2f',
  },
  levelText: {
    fontSize: 12,
    color: '#666',
  },
  selectedLevelText: {
    color: '#fff',
    fontWeight: 'bold',
  },
});