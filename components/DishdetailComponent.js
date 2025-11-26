import React, { Component } from 'react';
import { View, Text, FlatList, PanResponder, Alert } from 'react-native';
import { Card, Image, Icon, Rating, Input, Button } from 'react-native-elements';
import { Modal } from 'react-native';
import { baseUrl } from '../shared/baseUrl';
import { ScrollView } from 'react-native-virtualized-view';

import { postFavorite, postComment } from '../redux/ActionCreators';
import * as Animatable from 'react-native-animatable';

// redux
import { connect } from 'react-redux';
const mapStateToProps = (state) => {
  return {
    dishes: state.dishes,
    comments: state.comments,
    favorites: state.favorites
  }
};

const mapDispatchToProps = (dispatch) => ({
  postFavorite: (dishId) => dispatch(postFavorite(dishId)),
  postComment: (dishId, rating, author, comment) => dispatch(postComment(dishId, rating, author, comment))
});

class RenderDish extends Component {
  render() {
    // gesture
    const recognizeDrag = ({ moveX, moveY, dx, dy }) => {
      if (dx < -200) return 1; // right to left
      return 0;
    };
    const panResponder = PanResponder.create({
      onStartShouldSetPanResponder: (e, gestureState) => { return true; },
      onPanResponderEnd: (e, gestureState) => {
        if (recognizeDrag(gestureState) === 1) {
          Alert.alert(
            'Add Favorite',
            'Are you sure you wish to add ' + dish.name + ' to favorite?',
            [
              { text: 'Cancel', onPress: () => { /* nothing */ } },
              { text: 'OK', onPress: () => { this.props.favorite ? alert('Already favorite') : this.props.onPressFavorite() } },
            ]
          );
        }
        return true;
      }
    });
    
    const dish = this.props.dish;
    if (dish != null) {
      return (
        <Card {...panResponder.panHandlers}>
            <Image source={{ uri: baseUrl + dish.image }}  style={{ width: '100%', height: 100, flexGrow: 1, alignItems: 'center', justifyContent: 'center'}}>
            <Card.FeaturedTitle>{dish.name}</Card.FeaturedTitle>
          </Image>
          <Text style={{ margin: 10 }}>{dish.description}</Text>
          <View style={{ flexDirection: 'row', justifyContent: 'center', alignItems: 'center', marginTop: 10 }}>
            <Icon raised reverse type='font-awesome' color='#f50'
              name={this.props.favorite ? 'heart' : 'heart-o'}
              onPress={() => this.props.favorite ? alert('Already favorite') : this.props.onPressFavorite()} />
            <View style={{ width: 20 }} />
            <Icon raised reverse type='font-awesome' color='#512DA8'
              name='pencil'
              onPress={this.props.onPressComment} />
          </View>
        </Card>
      );
    }
    return (<View />);
  }
}

class RenderComments extends Component {
  render() {
    const comments = this.props.comments;
    return (
      <Card>
        <Card.Title>Comments</Card.Title>
        <Card.Divider />
        <FlatList data={comments}
          renderItem={({ item, index }) => this.renderCommentItem(item, index)}
          keyExtractor={(item) => item.id.toString()} />
      </Card>
    );
  }
  renderCommentItem(item, index) {
    return (
      <View key={index} style={{ margin: 10 }}>
        <Text style={{ fontSize: 14 }}>{item.comment}</Text>
        <Rating
          readonly
          startingValue={item.rating}
          imageSize={12}
          style={{ alignItems: 'flex-start', paddingVertical: 5 }}
        />
        <Text style={{ fontSize: 12 }}>{'-- ' + item.author + ', ' + new Date(item.date).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })} </Text>
      </View>
    );
  };
}

class Dishdetail extends Component {
  constructor(props) {
    super(props);
    this.state = {
      showModal: false,
      rating: 5,
      author: '',
      comment: ''
    };
    // Bind methods để tránh re-render không cần thiết
    this.toggleModal = this.toggleModal.bind(this);
    this.handleComment = this.handleComment.bind(this);
    this.resetForm = this.resetForm.bind(this);
    this.markFavorite = this.markFavorite.bind(this);
    // Flag để track xem đã chạy animation chưa (không dùng state để tránh re-render)
    this.hasAnimated = false;
  }

  componentDidMount() {
    // Đánh dấu đã chạy animation sau khi mount
    this.hasAnimated = true;
  }

  toggleModal() {
    this.setState((prevState) => ({ showModal: !prevState.showModal }));
  }

  handleComment() {
    const dishId = parseInt(this.props.route.params.dishId);
    if (this.state.author.trim() === '' || this.state.comment.trim() === '') {
      alert('Please fill in all fields');
      return;
    }
    this.props.postComment(dishId, this.state.rating, this.state.author, this.state.comment);
    this.setState({
      showModal: false,
      rating: 5,
      author: '',
      comment: ''
    });
  }

  resetForm() {
    this.setState({
      rating: 5,
      author: '',
      comment: '',
      showModal: false
    });
  }

  markFavorite(dishId) {
    this.props.postFavorite(dishId);
  }

  render() {
    const dishId = parseInt(this.props.route.params.dishId);
    const dish = this.props.dishes.dishes[dishId];
    const comments = this.props.comments.comments
      .filter((cmt) => cmt.dishId === dishId)
      .sort((a, b) => new Date(b.date) - new Date(a.date)); // Sắp xếp mới nhất đến cũ nhất
    const favorite = this.props.favorites.some((el) => el === dishId);
    return (
      <View style={{ flex: 1 }}>
        <ScrollView>
          <Animatable.View 
            animation={this.hasAnimated ? undefined : 'fadeInDown'} 
            duration={2000} 
            delay={1000}>
            <RenderDish 
              dish={dish} 
              favorite={favorite} 
              onPressFavorite={() => this.markFavorite(dishId)}
              onPressComment={this.toggleModal} />
          </Animatable.View>
          <Animatable.View 
            animation={this.hasAnimated ? undefined : 'fadeInUp'} 
            duration={2000} 
            delay={1000}>
            <RenderComments comments={comments} />
          </Animatable.View>
        </ScrollView>
        <Modal
          animationType={'slide'}
          transparent={false}
          visible={this.state.showModal}
          onRequestClose={this.toggleModal}>
          <View style={{ margin: 20 }}>
            <Rating
              showRating
              type="star"
              minValue={1}
              fractions={0}
              startingValue={this.state.rating}
              imageSize={40}
              onFinishRating={(rating) => this.setState({ rating: rating })}
              style={{ paddingVertical: 10 }}
            />
            <Input
              placeholder="Author"
              leftIcon={{ type: 'font-awesome', name: 'user-o' }}
              leftIconContainerStyle={{ paddingRight: 10 }}
              onChangeText={(author) => this.setState({ author: author })}
              value={this.state.author}
            />
            <Input
              placeholder="Comment"
              leftIcon={{ type: 'font-awesome', name: 'comment-o' }}
              leftIconContainerStyle={{ paddingRight: 10 }}
              onChangeText={(comment) => this.setState({ comment: comment })}
              value={this.state.comment}
              multiline={true}
              numberOfLines={4}
            />
            <View style={{ flexDirection: 'row', justifyContent: 'center', margin: 20 }}>
              <Button
                title="Submit"
                color="#512DA8"
                onPress={this.handleComment}
              />
              <View style={{ width: 10 }} />
              <Button
                title="Cancel"
                color="#808080"
                onPress={this.resetForm}
              />
            </View>
          </View>
        </Modal>
      </View>
    );
  }
}
export default connect(mapStateToProps, mapDispatchToProps)(Dishdetail);