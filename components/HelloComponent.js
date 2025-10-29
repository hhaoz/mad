import React, { Component } from 'react';
import { View, Text, Button } from 'react-native';

class Hello extends Component {
    constructor(props) {
        super(props);
        this.state = {
            age: 21,
            weight: 43
        };
    }

    render() {
        return (
            <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
                <Text style={{ margin: 50 }}>Hello World!</Text>
                <Text style={{ fontWeight: 'bold', fontStyle: 'italic' }}>
                    My name is {this.props.name}
                </Text>
                <Text style={{ color: 'red' }}>I'm {this.state.age} years old </Text>
                <Text style={{ backgroundColor: 'cyan' }}>
                    and my weight is {this.state.weight} kg
                </Text>
                <View style={{ margin: 12 }}>
                    <Button title='NEXT YEAR' onPress={() => this.onPressNextYear()} />
                </View>
                <View>
                    <Button title='PREVIOUS YEAR' onPress={() => this.onPressPreviousYear()} />
                </View>
            </View>
        );
    }

    onPressNextYear() {
        this.setState(prevState => ({
            age: prevState.age + 1,
            weight: prevState.weight + 2
        }));
    }

    onPressPreviousYear() {
        this.setState(prevState => {
            if (prevState.age > 0) {
                return {
                    age: prevState.age - 1,
                    weight: prevState.weight - 2
                };
            }
            return null;
        });
    }
}

export default Hello;
